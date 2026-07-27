import AsyncStorage from "@react-native-async-storage/async-storage";
import { MockTaskRepository } from "../MockTaskRepository";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe("MockTaskRepository", () => {
  let repository: MockTaskRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new MockTaskRepository();
  });

  it("should fetch tasks and load from initial seed when cache is empty", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const tasks = await repository.getTasks("demo-user-id");
    expect(tasks).toBeDefined();
    expect(tasks.length).toBeGreaterThan(0);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith("@tasks_cache_v1");
  });

  it("should load tasks from AsyncStorage cache if present", async () => {
    const mockCachedTasks = [
      {
        taskId: "cached-1",
        titleText: "Tarea Cacheada",
        descriptionText: "Descripción desde cache",
        isCompleted: false,
        createdAtIso: new Date().toISOString(),
        ownerUserId: "demo-user-id",
      },
    ];

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify(mockCachedTasks),
    );

    const tasks = await repository.getTasks("demo-user-id");
    expect(tasks.length).toBe(1);
    expect(tasks[0].title).toBe("Tarea Cacheada");
  });

  it("should create a new task and persist to AsyncStorage", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const newTask = await repository.createTask({
      title: "Nueva Tarea de Test",
      description: "Test description",
      userId: "demo-user-id",
    });

    expect(newTask).toBeDefined();
    expect(newTask.title).toBe("Nueva Tarea de Test");
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "@tasks_cache_v1",
      expect.stringContaining("Nueva Tarea de Test"),
    );
  });

  it("should toggle task completed state and save to cache", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const tasks = await repository.getTasks("demo-user-id");
    const targetId = tasks[0].id;
    const initialStatus = tasks[0].completed;

    const updatedTask = await repository.toggleTaskCompleted(targetId);
    expect(updatedTask.completed).toBe(!initialStatus);
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });

  it("should delete a task and update cache", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const initialTasks = await repository.getTasks("demo-user-id");
    const targetId = initialTasks[0].id;

    await repository.deleteTask(targetId);
    const remainingTasks = await repository.getTasks("demo-user-id");
    expect(remainingTasks.find((t) => t.id === targetId)).toBeUndefined();
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });
});
