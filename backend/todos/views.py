from rest_framework import generics
from rest_framework.response import Response

from .models import Todo
from .serializers import TodoSerializer


class TodoListCreateView(generics.ListCreateAPIView):
    queryset = Todo.objects.all().order_by("-created_at")
    serializer_class = TodoSerializer


class TodoDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Todo.objects.all()
    serializer_class = TodoSerializer


class TodoClearCompletedView(generics.GenericAPIView):
    queryset = Todo.objects.all()
    serializer_class = TodoSerializer

    def post(self, request, *args, **kwargs):
        deleted_count, _ = self.get_queryset().filter(completed=True).delete()
        return Response({"deleted": deleted_count})
