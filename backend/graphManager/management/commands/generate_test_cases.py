from django.core.management.base import BaseCommand
from graphManager.models import Node, Edge, GeneratedTestCase
import lmstudio as lms
from collections import defaultdict
from testDesigner import settings


class Command(BaseCommand):
    help = 'Generates test cases from the graph/tree structure using LLM'

    def handle(self, *args, **kwargs):
        self.stdout.write("🔄 Clearing old test cases...")
        GeneratedTestCase.objects.all().delete()

        model = lms.llm(settings.LLM_MODEL_IDENTIFIER)
        all_nodes = Node.objects.all()
        all_edges = Edge.objects.all()

        graph = defaultdict(list)
        node_map = {n.id: n for n in all_nodes}

        for edge in all_edges:
            graph[edge.from_node.id].append((edge.to_node.id, edge))

        # Find root nodes
        to_nodes = set(edge.to_node.id for edge in all_edges)
        root_nodes = [n for n in all_nodes if n.id not in to_nodes]

        self.stdout.write(
            f"🌳 Found {len(root_nodes)} root nodes. Starting DFS...")

        def format_prompt(path_label, step_lines):
            return f"""You are a QA test case generation expert. Based on the following UI interaction path, generate a test case in a clear and human-readable format with the following fields:

- Scenario: A short summary of what is being tested
- Steps: A numbered list of steps
- Validations: What should be verified, including UI state or visibility

Path:
{path_label}

Actions:
{chr(10).join(step_lines)}

Respond using the following markdown format:

### Scenario
...

### Steps
1. ...

### Validations
...
"""

        def parse_response(markdown):
            scenario = steps = validations = ""
            section = None
            for line in markdown.splitlines():
                line = line.strip()
                if line.startswith("### Scenario"):
                    section = "scenario"
                    continue
                elif line.startswith("### Steps"):
                    section = "steps"
                    continue
                elif line.startswith("### Validations"):
                    section = "validations"
                    continue

                if section == "scenario":
                    scenario += line + " "
                elif section == "steps":
                    steps += line + "\n"
                elif section == "validations":
                    validations += line + " "
            return scenario.strip(), steps.strip(), validations.strip()

        def dfs(current_node_id, path_nodes, path_edges):
            path_nodes.append(current_node_id)

            if current_node_id not in graph or not graph[current_node_id]:
                nodes_in_path = [node_map[nid] for nid in path_nodes]
                edges_in_path = path_edges

                path_label = " > ".join([n.name for n in nodes_in_path])
                step_lines = [
                    f"{i+1}. {edge.action or 'Do'} '{node_map[edge.from_node.id].name}'"
                    for i, edge in enumerate(edges_in_path)
                ]

                prompt = format_prompt(path_label, step_lines)
                result = model.respond(prompt)

                scenario, steps, validations = parse_response(result.content)

                GeneratedTestCase.objects.create(
                    page_name=nodes_in_path[0].page_name,
                    scenario=scenario,
                    steps=steps,
                    validations=validations,
                    path=path_label,
                    path_nodes=",".join(str(nid) for nid in path_nodes),
                    llm_model="llama-3.2-1b-instruct"
                )
                return

            for to_node_id, edge in graph[current_node_id]:
                dfs(to_node_id, path_nodes[:], path_edges + [edge])

        for root in root_nodes:
            dfs(root.id, [], [])

        self.stdout.write(self.style.SUCCESS(
            "✅ Test case generation complete using LLM."))
