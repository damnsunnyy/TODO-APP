from django.urls import path
from .views import TodoListCreateView, TodoDetailView, TodoClearCompletedView


urlpatterns = [
    path("", TodoListCreateView.as_view(), name="todo-list-create"),
    path("clear-completed/", TodoClearCompletedView.as_view(), name="todo-clear-completed"),
    path("<int:pk>/", TodoDetailView.as_view(), name="todo-detail"),
]
