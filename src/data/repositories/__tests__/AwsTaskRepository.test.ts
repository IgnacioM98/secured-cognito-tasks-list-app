import AsyncStorage from "@react-native-async-storage/async-storage";
import { AwsTaskRepository } from "../AwsTaskRepository";
import { IHttpClient } from "../../network/types";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe("AwsTaskRepository", () => {
  let mockHttpClient: jest.Mocked<IHttpClient>;
  let repository: AwsTaskRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    };
    repository = new AwsTaskRepository(mockHttpClient);
  });

  it("should fetch tasks from AWS and save to local AsyncStorage cache", async () => {
    const mockAwsTasks = [
      {
        taskId: "task-100",
        titleText: "AWS Task 1",
        descriptionText: "Description 1",
        isCompleted: false,
        createdAtIso: new Date().toISOString(),
        ownerUserId: "user-1",
      },
    ];

    mockHttpClient.get.mockResolvedValueOnce({
      status: 200,
      statusText: "OK",
      headers: {},
      data: mockAwsTasks,
    });

    const tasks = await repository.getTasks("user-1");
    expect(mockHttpClient.get).toHaveBeenCalledWith("/tasks");
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "@tasks_cache_v1",
      JSON.stringify(mockAwsTasks),
    );
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe("task-100");
    expect(tasks[0].title).toBe("AWS Task 1");
  });

  it("should create a task locally and send POST request to AWS", async () => {
    const createdAwsTask = {
      taskId: "task-200",
      titleText: "New Task Title",
      descriptionText: "New Description",
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "user-1",
    };

    mockHttpClient.post.mockResolvedValueOnce({
      status: 201,
      statusText: "Created",
      headers: {},
      data: createdAwsTask,
    });

    const newTask = await repository.createTask({
      title: "New Task Title",
      description: "New Description",
      userId: "user-1",
    });

    expect(mockHttpClient.post).toHaveBeenCalledWith(
      "/tasks",
      expect.objectContaining({
        titleText: "New Task Title",
        descriptionText: "New Description",
        ownerUserId: "user-1",
      }),
    );
    expect(newTask.id).toBe("task-200");
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });

  it("should toggle task completed state locally and send PATCH to AWS", async () => {
    const existingTask = {
      taskId: "task-300",
      titleText: "Task to Toggle",
      descriptionText: "Desc",
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "user-1",
    };

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify([existingTask]),
    );

    mockHttpClient.patch.mockResolvedValueOnce({
      status: 200,
      statusText: "OK",
      headers: {},
      data: { ...existingTask, isCompleted: true },
    });

    const toggled = await repository.toggleTaskCompleted("task-300");

    expect(toggled.completed).toBe(true);
    expect(mockHttpClient.patch).toHaveBeenCalledWith("/tasks/task-300", {
      isCompleted: true,
    });
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });

  it("should delete task locally and send DELETE to AWS", async () => {
    const existingTask = {
      taskId: "task-400",
      titleText: "Task to Delete",
      descriptionText: "Desc",
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "user-1",
    };

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify([existingTask]),
    );

    mockHttpClient.delete.mockResolvedValueOnce({
      status: 200,
      statusText: "OK",
      headers: {},
      data: { success: true },
    });

    await repository.deleteTask("task-400");

    expect(mockHttpClient.delete).toHaveBeenCalledWith("/tasks/task-400");
    expect(AsyncStorage.setItem).toHaveBeenCalledWith("@tasks_cache_v1", "[]");
  });

  it("should handle 403 Forbidden error when user lacks required scope", async () => {
    mockHttpClient.get.mockRejectedValueOnce({
      statusCode: 403,
      error: "Forbidden",
      message: "Access Denied",
    });

    await expect(repository.getTasks("user-1")).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
