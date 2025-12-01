from rest_framework import serializers
from .models import (
    CapturedDOM, Node, Edge, Tracker, Tracking,
    GeneratedTestCase, AutomatedTestCase, PageComponentModel
)

# --- 1. Automation Code Serializer ---


class AutomatedTestCaseSerializer(serializers.ModelSerializer):
    """Serializes the generated Playwright code (Page Object and Test Spec)."""
    class Meta:
        model = AutomatedTestCase
        fields = [
            'page_object_code',
            'test_spec_code',
            'llm_model',
            'generated_at'
        ]

# --- 2. Generated Test Case Serializer ---


class GeneratedTestCaseSerializer(serializers.ModelSerializer):
    """
    Serializes the human-readable test case.
    Crucially, it nests the automation results (AutomationResultSerializer).
    """
    # This must match the related_name='automation_results' in the AutomatedTestCase model
    automation_results = AutomatedTestCaseSerializer(many=True, read_only=True)

    class Meta:
        model = GeneratedTestCase
        fields = [
            'id',
            'page_name',
            'scenario',
            'steps',
            'validations',
            'path',
            'path_nodes',
            'generated_on',
            'llm_model',
            'automation_results'  # <--- THIS IS THE FIX
        ]


# --- Other Necessary Serializers (for completeness) ---
class CapturedDOMSerializer(serializers.ModelSerializer):
    class Meta:
        model = CapturedDOM
        fields = '__all__'


class NodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Node
        fields = '__all__'


class EdgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Edge
        fields = '__all__'


class PageComponentModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = PageComponentModel
        fields = '__all__'


class TrackerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tracker
        fields = '__all__'


class TrackingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tracking
        fields = '__all__'
