from django.db import models
import uuid

# Create your models here.

# CapturedDOM Model remains the same


class CapturedDOM(models.Model):
    url = models.URLField()
    page_name = models.CharField(max_length=255, blank=True, null=True)
    dom_json = models.JSONField()
    device = models.TextField(blank=True, null=True)
    platform = models.CharField(max_length=255, blank=True, null=True)
    language = models.CharField(max_length=50, blank=True, null=True)
    vendor = models.CharField(max_length=255, blank=True, null=True)
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.url} ({self.created_at})"

# Node Model


class Node(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)  # e.g., "id: password-label"
    page_name = models.CharField(max_length=255)
    type = models.CharField(max_length=50, blank=True,
                            null=True)  # e.g., "div", "label"
    # Store all attributes as JSON (e.g., {"class": "foo bar", "id": "label-id"})
    attributes = models.JSONField(blank=True, null=True)
    # Store text content if the node has any text (for non-element nodes)
    text_content = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, default="captured")
    parent = models.ForeignKey(
        'self', related_name='children', on_delete=models.CASCADE, null=True, blank=True)
    captured_dom = models.ForeignKey(
        CapturedDOM, related_name='nodes', on_delete=models.CASCADE)

    def __str__(self):
        return f"Node {self.name} ({self.id})"

# Edge Model


class Edge(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    from_node = models.ForeignKey(
        Node, related_name='outgoing_edges', on_delete=models.CASCADE)
    to_node = models.ForeignKey(
        Node, related_name='incoming_edges', on_delete=models.CASCADE)
    status = models.CharField(max_length=50, default="captured")

    def __str__(self):
        return f"Edge from {self.from_node.id} to {self.to_node.id}"


class Tracker(models.Model):
    # e.g., 'Release 1.0 Regression'
    name = models.CharField(max_length=255, primary_key=True)
    # Name or email of QA engineer
    created_by = models.CharField(max_length=255)
    created_on = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    # What is this tracker about?
    description = models.TextField(null=True, blank=True)

    def __str__(self):
        return self.name


class Tracking(models.Model):
    tracker = models.ForeignKey(Tracker, on_delete=models.CASCADE)
    node = models.ForeignKey(Node, on_delete=models.CASCADE)
    status = models.CharField(max_length=50)  # Not restricted by choices

    # Error message, skip reason, etc.
    comment = models.TextField(null=True, blank=True)
    updated_by = models.CharField(
        max_length=255, null=True, blank=True)  # Who did the tracking?
    updated_on = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('tracker', 'node')
        indexes = [
            models.Index(fields=['tracker', 'status']),
        ]

    def __str__(self):
        return f"{self.tracker.name} - {self.node.name} [{self.status}]"


# class GeneratedTestCase(models.Model):
#     page_name = models.CharField(max_length=255)  # Root page
#     scenario = models.TextField()
#     steps = models.TextField()
#     validations = models.TextField(null=True, blank=True)
#     path = models.TextField()  # e.g. "Login > Dashboard > Settings"
#     path_nodes = models.TextField()  # e.g. "12,17,23"

#     generated_on = models.DateTimeField(auto_now_add=True)
#     llm_model = models.CharField(max_length=100, default="Mistral")

#     class Meta:
#         indexes = [
#             models.Index(fields=['page_name']),
#         ]

#     def get_node_ids(self):
#         return list(map(int, self.path_nodes.split(",")))

#     def __str__(self):
#         return f"{self.page_name} — {self.path}"

class GeneratedTestCase(models.Model):
    page_name = models.CharField(max_length=255)  # Root page
    scenario = models.TextField()
    steps = models.TextField()
    validations = models.TextField(null=True, blank=True)
    path = models.TextField()  # e.g. "Login > Dashboard > Settings"
    # The IDs of the key nodes in the component/test path (stored as CSV string)
    path_nodes = models.TextField()

    generated_on = models.DateTimeField(auto_now_add=True)
    llm_model = models.CharField(max_length=100, default="Mistral")

    class Meta:
        indexes = [
            models.Index(fields=['page_name']),
        ]

    def get_node_ids(self):
        # Assumes UUIDs are stored separated by commas
        return self.path_nodes.split(",")

    def __str__(self):
        return f"{self.page_name} — {self.scenario}"

# New Model 1: To store the identified components (Phase 2 output)


class PageComponentModel(models.Model):
    captured_dom = models.ForeignKey(
        CapturedDOM, related_name='components', on_delete=models.CASCADE)
    root_node = models.ForeignKey(
        Node, related_name='is_component_root', on_delete=models.CASCADE)
    # e.g., 'Login Form', 'Navigation Menu'
    component_type = models.CharField(max_length=100)
    status = models.CharField(max_length=50, default="identified")

    # JSON array of UUID strings for the limited set of interactive nodes
    limited_node_ids = models.JSONField(null=True, blank=True)

    class Meta:
        unique_together = ('captured_dom', 'root_node')
        indexes = [
            models.Index(fields=['component_type']),
        ]

    def __str__(self):
        return f"Component: {self.component_type} on {self.captured_dom.page_name}"


# New Model 2: To store the generated Playwright code (Phase 3 output)
class AutomatedTestCase(models.Model):
    generated_test_case = models.ForeignKey(
        GeneratedTestCase,
        on_delete=models.CASCADE,
        related_name='automation_results'
    )
    # The Playwright Page Object Model class code (e.g., LoginPage.ts)
    page_object_code = models.TextField()
    # The Playwright test spec code (e.g., login.spec.ts)
    test_spec_code = models.TextField()

    llm_model = models.CharField(max_length=100, default="GPT-4")
    generated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['llm_model']),
        ]

    def __str__(self):
        return f"Automation for {self.generated_test_case.scenario}"
