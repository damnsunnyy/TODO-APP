from rest_framework.test import APITestCase

from .models import Todo


class TodoApiTests(APITestCase):
    def setUp(self):
        self.url = "/api/todos/"

    def test_create_trims_title_and_defaults_to_pending(self):
        response = self.client.post(self.url, {"title": "  Write tests  "}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["title"], "Write tests")
        self.assertFalse(response.data["completed"])

    def test_create_rejects_blank_title(self):
        response = self.client.post(self.url, {"title": "   "}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("title", response.data)

    def test_create_rejects_titles_over_two_hundred_characters(self):
        response = self.client.post(self.url, {"title": "x" * 201}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_list_returns_created_todos(self):
        Todo.objects.create(title="First task")
        Todo.objects.create(title="Second task")
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_patch_updates_title_and_completion(self):
        todo = Todo.objects.create(title="Draft")
        response = self.client.patch(
            f"{self.url}{todo.pk}/",
            {"title": "Final draft", "completed": True},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["title"], "Final draft")
        self.assertTrue(response.data["completed"])

    def test_delete_removes_todo(self):
        todo = Todo.objects.create(title="Remove me")
        response = self.client.delete(f"{self.url}{todo.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Todo.objects.filter(pk=todo.pk).exists())

    def test_missing_todo_returns_not_found(self):
        response = self.client.get(f"{self.url}99999/")
        self.assertEqual(response.status_code, 404)


    def test_clear_completed_deletes_only_completed_todos_and_is_idempotent(self):
        Todo.objects.create(title="Pending task", completed=False)
        Todo.objects.create(title="Finished one", completed=True)
        Todo.objects.create(title="Finished two", completed=True)

        response = self.client.post(f"{self.url}clear-completed/", {}, format="json")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"deleted": 2})
        self.assertEqual(list(Todo.objects.values_list("title", flat=True)), ["Pending task"])

        repeated = self.client.post(f"{self.url}clear-completed/", {}, format="json")
        self.assertEqual(repeated.status_code, 200)
        self.assertEqual(repeated.data, {"deleted": 0})
