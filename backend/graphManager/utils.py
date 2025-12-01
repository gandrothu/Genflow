from .models import Node, CapturedDOM, PageComponentModel
from django.db.models import Q
import json
import os
import re

# --- AI BACKEND CONFIGURATION ---

# Control switch: 'LM_STUDIO' or 'GEMINI'
LLM_BACKEND = os.getenv("LLM_BACKEND", "LM_STUDIO")

# LM Studio Configuration
LLM_MODEL_TEST_GEN = os.getenv("LLM_MODEL_TEST_GEN", "llama-3.2-1b-instruct")
LLM_MODEL_CODE_GEN = os.getenv("LLM_MODEL_CODE_GEN", "llama-3.2-1b-instruct")

# Gemini/Cloud Configuration
# You must set this in your environment or Django settings.
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


# Initialize clients based on the backend setting
LM_STUDIO_CLIENT = None
GEMINI_CLIENT = None

if LLM_BACKEND == 'LM_STUDIO':
    try:
        import lmstudio as lms
        # Initialize the client only if the backend is set to LM_STUDIO
        LM_STUDIO_CLIENT = lms.llm(LLM_MODEL_TEST_GEN)
        print(
            f"LLM Backend: LM Studio initialized with model: {LLM_MODEL_TEST_GEN}")
    except ImportError:
        print("ERROR: LM Studio backend selected but 'lmstudio' library not found. Falling back to Mock.")
    except Exception as e:
        print(
            f"WARNING: Could not initialize LM Studio client. Falling back to Mock. Error: {e}")

elif LLM_BACKEND == 'GEMINI':
    try:
        from google import genai
        if GEMINI_API_KEY:
            # Initialize the client using the API key
            GEMINI_CLIENT = genai.Client(api_key=GEMINI_API_KEY)
            print(
                f"LLM Backend: Gemini initialized with model: {GEMINI_MODEL}")
        else:
            print("ERROR: GEMINI_API_KEY not found. Falling back to Mock.")
    except ImportError:
        print("ERROR: Gemini backend selected but 'google-genai' library not found. Falling back to Mock.")
    except Exception as e:
        print(
            f"WARNING: Could not initialize Gemini client. Falling back to Mock. Error: {e}")


def call_llm_service(prompt, system_prompt="", is_json_output=False, model_hint="test_gen"):
    """
    Function to call the selected LLM service (LM Studio or Gemini).
    """

    # --- MOCK FALLBACK ---
    if LLM_BACKEND == 'LM_STUDIO' and LM_STUDIO_CLIENT is None:
        print("MOCK: LM Studio client not available. Returning mock data.")
    elif LLM_BACKEND == 'GEMINI' and GEMINI_CLIENT is None:
        print("MOCK: Gemini client not available. Returning mock data.")
    else:
        pass  # Proceed to real call

    if (LLM_BACKEND == 'LM_STUDIO' and LM_STUDIO_CLIENT is None) or \
       (LLM_BACKEND == 'GEMINI' and GEMINI_CLIENT is None):
        if is_json_output:
            return json.dumps([{"scenario": "Mock Test Case", "steps": "Mock Steps", "validations": "Mock Validation", "key_node_ids": ["mock-id-1"], "component_name_refined": "Mock Component"}])
        else:
            return "{\"page_object_code\": \"// Mock POM Code\", \"test_spec_code\": \"// Mock Test Code\"}"

    full_prompt = (
        f"SYSTEM INSTRUCTION: {system_prompt}\n" if system_prompt else "") + prompt
    response_text = ""

    try:
        # --- LM STUDIO EXECUTION ---
        if LLM_BACKEND == 'LM_STUDIO':
            # Use the model hint to select the correct model name if needed
            model_name = LLM_MODEL_CODE_GEN if model_hint == 'code_gen' else LLM_MODEL_TEST_GEN

            # Re-initialize the client for the specific model if necessary,
            # or rely on the single, globally initialized client with a simple respond call
            result = LM_STUDIO_CLIENT.respond(full_prompt)
            response_text = result.text.strip()

        # --- GEMINI EXECUTION ---
        elif LLM_BACKEND == 'GEMINI':
            # Gemini supports passing system instructions directly
            response = GEMINI_CLIENT.models.generate_content(
                model=GEMINI_MODEL,
                contents=full_prompt,
                config={
                    "system_instruction": system_prompt
                } if system_prompt else {}
            )
            response_text = response.text.strip()

        # --- RESPONSE CLEANUP ---
        if is_json_output:
            # Attempt to clean the response, removing markdown fence
            cleaned_json = re.sub(r"```json\s*|```\s*", "",
                                  response_text, flags=re.IGNORECASE).strip()
            return cleaned_json

        return response_text

    except Exception as e:
        print(
            f"Error calling {LLM_BACKEND} for prompt (is_json_output={is_json_output}): {e}")
        raise


# --- PHASE 2: COMPONENT IDENTIFICATION UTILITIES (Unmodified, only import structure changes) ---

def get_subtree_nodes(root_node, include_self=True):
    # ... (implementation remains the same)
    nodes_list = []
    if include_self:
        nodes_list.append(root_node)

    for child in root_node.children.all():
        nodes_list.extend(get_subtree_nodes(child, include_self=True))

    return nodes_list


def identify_components_for_llm(captured_dom_instance):
    """
    Applies heuristics to identify logical components (subtrees) and prunes them
    to a 'limited set' of interactive nodes for LLM processing (Phase 2).
    """
    all_nodes_queryset = Node.objects.filter(
        captured_dom=captured_dom_instance).select_related('parent')
    processed_node_ids = set()
    components_for_llm = []

    # P1: Semantic Tag & Role Priority
    strong_candidates = all_nodes_queryset.filter(
        Q(type__in=['form', 'table', 'nav', 'header', 'footer', 'aside']) |
        Q(attributes__has_key='role')
    ).order_by('id')

    # P2: Class-Based Heuristics
    class_candidates = all_nodes_queryset.exclude(
        id__in=strong_candidates.values_list('id', flat=True)
    ).filter(
        Q(attributes__class__icontains='wrapper') |
        Q(attributes__class__icontains='container') |
        Q(attributes__class__icontains='form-group') |
        Q(attributes__class__startswith='Mui') |
        Q(attributes__class__icontains='login') |
        Q(attributes__class__icontains='navbar') |
        Q(attributes__class__icontains='modal')
    ).order_by('id')

    all_candidates = list(strong_candidates) + list(class_candidates)

    seen_candidates = set()
    unique_candidates = []
    for node in all_candidates:
        if node.id not in seen_candidates:
            seen_candidates.add(node.id)
            unique_candidates.append(node)

    for root_node in unique_candidates:
        if root_node.id in processed_node_ids:
            continue

        full_subtree = get_subtree_nodes(root_node, include_self=True)
        interactive_nodes = []

        for n in full_subtree:
            if n.type in ['input', 'button', 'a', 'label', 'select', 'textarea'] or n.text_content.strip():
                interactive_nodes.append(n)

        key_interactive_count = sum(1 for n in interactive_nodes if n.type in [
                                    'input', 'button', 'a', 'select', 'textarea'])

        if key_interactive_count >= 2:

            for node in full_subtree:
                processed_node_ids.add(node.id)

            component_obj = PageComponentModel.objects.create(
                captured_dom=captured_dom_instance,
                root_node=root_node,
                component_type=root_node.name,
                limited_node_ids=[str(n.id) for n in interactive_nodes]
            )

            components_for_llm.append({
                "component_db_id": component_obj.id,
                "page_name": captured_dom_instance.page_name,
                "root_node_name": root_node.name,
                "root_node_type": root_node.type,
                "limited_node_data": [{
                    "id": str(n.id),
                    "name": n.name,
                    "type": n.type,
                    "attributes": n.attributes,
                    "text_content": n.text_content
                } for n in interactive_nodes],
            })

    return components_for_llm
