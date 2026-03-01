"""URL routing for plans."""
from django.urls import path
from . import views

app_name = "plans"

urlpatterns = [
    path("", views.PlanListView.as_view(), name="list"),
    path("current/", views.CurrentPlanView.as_view(), name="current"),
    path("select/", views.SelectPlanView.as_view(), name="select"),
]
