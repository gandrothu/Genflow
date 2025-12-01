from django.db import transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Node, Edge, Tracker, Tracking, GeneratedTestCase, CapturedDOM, PageComponentModel, AutomatedTestCase
from .serializers import NodeSerializer, EdgeSerializer, TrackerSerializer, TrackingSerializer, GeneratedTestCaseSerializer, CapturedDOMSerializer
from .utils import identify_components_for_llm, call_llm_service, LM_STUDIO_CLIENT, LLM_MODEL_TEST_GEN, LLM_MODEL_CODE_GEN, LLM_BACKEND
import json

# ===== NODES =====


@api_view(['GET', 'POST'])
def node_list_create(request):
    if request.method == 'GET':
        nodes = Node.objects.all()
        serializer = NodeSerializer(nodes, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = NodeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def node_detail(request, pk):
    try:
        node = Node.objects.get(pk=pk)
    except Node.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(NodeSerializer(node).data)
    elif request.method == 'PUT':
        serializer = NodeSerializer(node, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        node.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def nodes_by_page(request, page_name):
    nodes = Node.objects.filter(page_name=page_name)
    serializer = NodeSerializer(nodes, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def list_page_names(request):
    page_names = Node.objects.values_list(
        'page_name', flat=True).distinct().order_by('page_name')
    return Response(list(page_names))

# ===== EDGES =====


@api_view(['GET', 'POST'])
def edge_list_create(request):
    if request.method == 'GET':
        edges = Edge.objects.all()
        serializer = EdgeSerializer(edges, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = EdgeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def edge_detail(request, pk):
    try:
        edge = Edge.objects.get(pk=pk)
    except Edge.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(EdgeSerializer(edge).data)
    elif request.method == 'PUT':
        serializer = EdgeSerializer(edge, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        edge.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def edges_by_page(request, page_name):
    edges = Edge.objects.filter(from_node__page_name=page_name)
    serializer = EdgeSerializer(edges, many=True)
    return Response(serializer.data)


# ===== TRACKERS =====


@api_view(['GET', 'POST'])
def tracker_list_create(request):
    if request.method == 'GET':
        trackers = Tracker.objects.all()
        serializer = TrackerSerializer(trackers, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = TrackerSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def tracker_detail(request, pk):
    try:
        tracker = Tracker.objects.get(pk=pk)
    except Tracker.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(TrackerSerializer(tracker).data)
    elif request.method == 'PUT':
        serializer = TrackerSerializer(tracker, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        tracker.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ===== TRACKING =====


@api_view(['GET', 'POST'])
def tracking_list_create(request):
    if request.method == 'GET':
        tracking = Tracking.objects.all()
        serializer = TrackingSerializer(tracking, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = TrackingSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def tracking_detail(request, pk):
    try:
        tracking = Tracking.objects.get(pk=pk)
    except Tracking.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(TrackingSerializer(tracking).data)
    elif request.method == 'PUT':
        serializer = TrackingSerializer(tracking, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        tracking.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def tracking_by_tracker(request, tracker_name):
    tracking = Tracking.objects.filter(tracker__name=tracker_name)
    serializer = TrackingSerializer(tracking, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def tracking_by_tracker_status(request, tracker_name, status_val):
    tracking = Tracking.objects.filter(
        tracker__name=tracker_name, status=status_val)
    serializer = TrackingSerializer(tracking, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def testcases_by_page(request, page_name):
    """
    Retrieves all generated test cases for a page, efficiently prefetching
    the related automation code (AutomatedTestCase).
    """
    try:
        # Use select_related/prefetch_related for efficient fetching
        cases = GeneratedTestCase.objects.filter(
            page_name=page_name
        ).prefetch_related(
            'automation_results'  # This matches the related_name in AutomatedTestCase model
        ).order_by('-generated_on')

        # NOTE: You will need to ensure GeneratedTestCaseSerializer handles the nested automation_results data.
        serializer = GeneratedTestCaseSerializer(cases, many=True)
        print(f"Retrieved {cases.count()} test cases for page: {page_name}")
        return Response(serializer.data)

    except Exception as e:
        print(f"Error fetching test cases: {e}")
        return Response({"error": "Failed to retrieve test cases."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


def extract_nodes_and_edges(dom_json, page_name, parent=None, captured_dom=None):
    if not dom_json:
        return []

    # Extract tag and attributes from the JSON
    tag = dom_json.get('tag')
    attributes = dom_json.get('attributes', {})
    children = dom_json.get('children', [])
    text_content = dom_json.get('text', '')

    # Generate a name based on available attributes
    if attributes.get('id'):
        name = f"id: {attributes['id']}"
    elif attributes.get("data-testid"):
        name = f"test-id: {attributes['data-testid']}"
    elif tag:
        name = f"tag: {tag}"
    else:
        name = f"text: {text_content}"

    # Create node entry in the database
    node = Node.objects.create(
        name=name,
        page_name=page_name,
        type=tag,
        attributes=attributes,  # Save all attributes as JSON
        text_content=text_content,  # Store text content if available
        captured_dom=captured_dom,
        parent=parent
    )

    # Create edges (parent-child relationships)
    if parent:
        Edge.objects.create(
            from_node=parent,
            to_node=node,
            status="captured"
        )

    # Recurse through children nodes
    for child in children:
        extract_nodes_and_edges(child, page_name, node, captured_dom)

    return node


# --- AGENTIC PIPELINE FUNCTIONS (PHASE 2 & 3) ---

def llm_test_case_generator_agent(component_data, component_db_id):
    """
    Agent 1 (Test Case Generation) and Agent 2 (Code Generation) logic.
    """
    page_name = component_data['page_name']
    root_name = component_data['root_node_name']
    limited_nodes_json = json.dumps(
        component_data['limited_node_data'], indent=2)

    # 1. LLM 1: Test Case Generation (JSON Output)
    test_case_system_prompt = "You are a Senior QA Engineer. Your task is to analyze a DOM component and generate comprehensive test scenarios. Your output MUST be a clean JSON array of test case objects."
    test_case_prompt = f"""
    Analyze the DOM component data provided below and generate a list of 5-10 detailed test scenarios. 
    
    Component Context: {page_name} - {root_name}
    
    Limited Interactive Node Data (Playwright Locator Context):
    {limited_nodes_json}
    
    For each scenario, provide:
    - 'scenario': A descriptive name (e.g., 'Successful Login').
    - 'steps': Clear, sequential Gherkin-style steps.
    - 'validations': Expected outcomes and assertions.
    - 'key_node_ids': A list of the Node UUID strings involved in this specific test path.
    - 'component_name_refined': A refined, user-friendly name for this component (e.g., 'Login Form').
    """

    try:
        # Call the switched LLM service for JSON test cases (Test Gen Agent)
        json_response_str = call_llm_service(
            test_case_prompt,
            system_prompt=test_case_system_prompt,
            is_json_output=True,
            model_hint='test_gen'  # Model hint for utils.py to potentially select model
        )
        raw_test_cases = json.loads(json_response_str)

        # Update component name with LLM's refined result (Phase 2 completion)
        if raw_test_cases and 'component_name_refined' in raw_test_cases[0]:
            PageComponentModel.objects.filter(pk=component_db_id).update(
                component_type=raw_test_cases[0]['component_name_refined'],
                status='tests_generated'
            )

        # 2. Iterate through generated test cases and store them
        for case in raw_test_cases:
            generated_tc = GeneratedTestCase.objects.create(
                page_name=page_name,
                scenario=case.get('scenario', 'Unknown Scenario'),
                steps=case.get('steps', ''),
                validations=case.get('validations', ''),
                path=case.get('component_name_refined', root_name),
                path_nodes=",".join(case.get('key_node_ids', [])),
                llm_model=LLM_BACKEND  # Use the chosen backend name
            )

            # 3. LLM 2: Code Generation (Non-JSON Output)
            code_gen_system_prompt = "You are a Playwright Automation Expert. Your task is to generate clean TypeScript code following the Page Object Model (POM) design pattern. Output a clean JSON object containing 'page_object_code' and 'test_spec_code'."
            code_gen_prompt = f"""
            Generate the corresponding Playwright/TypeScript code for the test case below.
            
            - **Page Object Class:** Must be named appropriately (e.g., LoginPage). Do NOT include 'import {{ test, expect }}' here. Locator variables and methods must be self-explanatory.
            - **Test Spec:** Focus only on the test steps. Assume `authorPageObjectManager` handles the initial navigation/login setup.
            
            Component Name: {case.get('component_name_refined', root_name)}
            Component Node Data: {limited_nodes_json}
            
            Test Scenario: {case.get('scenario', 'Unknown Scenario')}
            Test Steps: {case.get('steps', '')}
            
            Output a JSON object with two fields: 'page_object_code' (the Page Object class code) and 'test_spec_code' (the test spec file code). The output JSON MUST be parsable.
            """

            # Call the switched LLM service for code generation (Code Gen Agent)
            code_json_str = call_llm_service(
                code_gen_prompt,
                system_prompt=code_gen_system_prompt,
                is_json_output=True,  # Still requesting JSON but content is code strings
                model_hint='code_gen'
            )

            try:
                code_response = json.loads(code_json_str)
            except json.JSONDecodeError:
                print(f"Error parsing code generation JSON: {code_json_str}")
                code_response = {}

            # 4. Store Automated Test Case
            AutomatedTestCase.objects.create(
                generated_test_case=generated_tc,
                page_object_code=code_response.get(
                    'page_object_code', '// Error generating POM'),
                test_spec_code=code_response.get(
                    'test_spec_code', '// Error generating Test Spec'),
                llm_model=LLM_BACKEND  # Use the chosen backend name
            )

    except Exception as e:
        print(f"Agent Pipeline Failed for Component {root_name}: {e}")
        PageComponentModel.objects.filter(
            pk=component_db_id).update(status=f'failed: {e}')


def start_agent_pipeline(captured_dom_id):
    """
    Triggers Phase 2 (Component Identification) and Phase 3 (Test Case/Code Generation).
    This function should be replaced by your asynchronous task call (e.g., Celery).
    """
    try:
        captured_dom = CapturedDOM.objects.get(pk=captured_dom_id)
    except CapturedDOM.DoesNotExist:
        print(f"CapturedDOM with ID {captured_dom_id} not found.")
        return

    # Phase 2: Identify components using heuristics and store PageComponentModel
    components_to_process = identify_components_for_llm(captured_dom)
    print(
        f"Identified {len(components_to_process)} components for LLM processing using {LLM_BACKEND} backend.")

    # Phase 3: Run the agents for each component
    for component in components_to_process:
        # --- ASYNCHRONOUS TRIGGER: STARTING THE PIPELINE ---
        # NOTE: Replace this synchronous call with your queue mechanism (e.g., Celery or Django Q)
        llm_test_case_generator_agent(component, component['component_db_id'])

    print(f"Agent pipeline finished for {captured_dom.page_name}.")


@api_view(["POST"])
def capture_dom(request):
    data = request.data.copy()
    ip = get_client_ip(request)
    data["ip_address"] = ip

    serializer = CapturedDOMSerializer(data=data)
    if serializer.is_valid():
        with transaction.atomic():
            captured_dom = serializer.save()

            extract_nodes_and_edges(
                captured_dom.dom_json, captured_dom.page_name, captured_dom=captured_dom
            )

        # --- ASYNCHRONOUS TRIGGER: STARTING THE PIPELINE ---
        # The database save is complete, now start the slow LLM process in the background.
        # start_agent_pipeline(captured_dom.id)

        return Response(
            {"message": "DOM captured. Analysis started in background.",
                "id": captured_dom.id},
            status=status.HTTP_201_CREATED
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def list_captures(request):
    captures = CapturedDOM.objects.all().order_by("-created_at")
    serializer = CapturedDOMSerializer(captures, many=True)
    return Response(serializer.data)


@api_view(["DELETE"])
def delete_capture(request, pk):
    try:
        capture = CapturedDOM.objects.get(pk=pk)
        capture.delete()  # This will automatically delete related nodes and edges
        return Response({"success": True}, status=status.HTTP_204_NO_CONTENT)
    except CapturedDOM.DoesNotExist:
        return Response({"error": "DOM Not found"}, status=status.HTTP_404_NOT_FOUND)


def get_client_ip(request):
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0]
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


@api_view(["GET"])
def get_capture(request, pk):
    """Retrieve a single captured DOM by ID"""
    try:
        capture = CapturedDOM.objects.get(pk=pk)
        serializer = CapturedDOMSerializer(capture)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except CapturedDOM.DoesNotExist:
        return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PATCH"])
def update_page_name(request, pk):
    try:
        capture = CapturedDOM.objects.get(pk=pk)
    except CapturedDOM.DoesNotExist:
        return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)

    page_name = request.data.get("page_name", None)
    if page_name is not None:
        with transaction.atomic():
            capture.page_name = page_name
            capture.save()

            capture.nodes.update(page_name=page_name)

        serializer = CapturedDOMSerializer(capture)
        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response({"error": "page_name is required"}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def list_page_names(request):
    """Retrieve all unique page names."""
    page_names = CapturedDOM.objects.values_list(
        "page_name", flat=True).distinct()
    return Response(page_names)
