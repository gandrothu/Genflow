"""
URL configuration for testDesigner project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
# from django.contrib import admin
# from django.urls import path
# from graphManager import views

# from django.urls import path, include
# from rest_framework.routers import DefaultRouter
# from graphManager.views import NodeViewSet, EdgeViewSet, TrackerViewSet, TrackingViewSet

# router = DefaultRouter()
# router.register('nodes', NodeViewSet)
# router.register('edges', EdgeViewSet)
# router.register('trackers', TrackerViewSet)
# router.register('tracking', TrackingViewSet)

# urlpatterns = [
#     path('admin/', admin.site.urls),
#     path('api/', include(router.urls)),
# ]


from django.contrib import admin
from django.urls import path
from graphManager import views

urlpatterns = [
    path('admin/', admin.site.urls),

    # Node
    path('api/nodes/', views.node_list_create),
    path('api/nodes/<int:pk>/', views.node_detail),
    path('api/nodes/by-page/<str:page_name>/', views.nodes_by_page),
    path('api/nodes/page-names/', views.list_page_names),

    # Edge
    path('api/edges/', views.edge_list_create),
    path('api/edges/<int:pk>/', views.edge_detail),
    path('api/edges/by-page/<str:page_name>/', views.edges_by_page),

    # Tracker
    path('api/trackers/', views.tracker_list_create),
    path('api/trackers/<str:pk>/', views.tracker_detail),

    # Tracking
    path('api/tracking/', views.tracking_list_create),
    path('api/tracking/<int:pk>/', views.tracking_detail),
    path('api/tracking/by-tracker/<str:tracker_name>/', views.tracking_by_tracker),
    path('api/tracking/by-tracker-status/<str:tracker_name>/<str:status_val>/',
         views.tracking_by_tracker_status),

    # Testcases
    path('api/testcases/by-page/<str:page_name>/', views.testcases_by_page),

    path("api/captures/", views.capture_dom, name="capture_dom"),
    path("api/captures/list/", views.list_captures, name="list_captures"),
    path("api/captures/<int:pk>/delete",
         views.delete_capture, name="delete_capture"),
    path("api/captures/<int:pk>/", views.get_capture, name="get_capture"),
    path("api/captures/<int:pk>/update_page_name/",
         views.update_page_name, name="update_page_name"),
    path("api/captures/page_names/", views.list_page_names, name="list_page_names"),
]
