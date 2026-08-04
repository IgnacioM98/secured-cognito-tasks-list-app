import { verifyJwtScope } from "./jwtDecoder";
import { TaskModel } from "../models/TaskModel";
import { LoggerService } from "../observability/LoggerService";

export class CognitoAuthorizerMiddleware {
  private static mockTasks: TaskModel[] = [
    {
      taskId: "1",
      titleText: "Configurar proyecto con Amplify y React Native",
      descriptionText: "Establecer la estructura base y la autenticación",
      isCompleted: true,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "demo-user-id",
    },
    {
      taskId: "2",
      titleText: "Implementar Autorización por Scopes (AuthZ)",
      descriptionText: "Verificación de JWT y scopes de Cognito en el middleware",
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "demo-user-id",
    },
  ];

  static handleTasksEndpoint(
    authHeader: string | undefined,
    requiredScopesOrOptions?:
      | string[]
      | {
          method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
          body?: any;
          taskId?: string;
          requiredScopes?: string[];
        },
    methodArg: "GET" | "POST" | "PATCH" | "PUT" | "DELETE" = "GET",
  ): { status: number; data: any; message?: string } {
    let method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE" = methodArg;
    let body: any = undefined;
    let taskId: string | undefined = undefined;
    let requiredScopes: string[] | undefined = undefined;

    if (Array.isArray(requiredScopesOrOptions)) {
      requiredScopes = requiredScopesOrOptions;
    } else if (requiredScopesOrOptions) {
      method = requiredScopesOrOptions.method || methodArg;
      body = requiredScopesOrOptions.body;
      taskId = requiredScopesOrOptions.taskId;
      requiredScopes = requiredScopesOrOptions.requiredScopes;
    }

    if (!requiredScopes) {
      requiredScopes =
        method === "GET"
          ? ["tasks/read", "aws.cognito.signin.user.admin"]
          : ["tasks/write", "aws.cognito.signin.user.admin"];
    }

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      LoggerService.logAuthZCheck("/tasks", requiredScopes, false, 401);
      return {
        status: 401,
        data: null,
        message:
          "Header Authorization con formato Bearer no proporcionado (401 Unauthorized)",
      };
    }

    const token = authHeader.split(" ")[1];
    const verification = verifyJwtScope(token, requiredScopes);

    LoggerService.logAuthZCheck(
      "/tasks",
      requiredScopes,
      verification.authorized,
      verification.statusCode,
    );

    if (!verification.authorized) {
      return {
        status: verification.statusCode,
        data: null,
        message: verification.message,
      };
    }

    if (method === "GET") {
      return { status: 200, data: [...this.mockTasks] };
    }

    if (method === "POST") {
      const newTask: TaskModel = {
        taskId:
          body?.taskId || `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        titleText: body?.title || body?.titleText || "Nueva tarea AWS",
        descriptionText: body?.description || body?.descriptionText,
        isCompleted: body?.isCompleted ?? false,
        createdAtIso: new Date().toISOString(),
        ownerUserId: body?.ownerUserId || body?.userId || "demo-user-id",
      };
      this.mockTasks.unshift(newTask);
      return { status: 201, data: newTask };
    }

    if (method === "PATCH" || method === "PUT") {
      const targetId = taskId;
      const index = this.mockTasks.findIndex((t) => t.taskId === targetId);
      if (index === -1) {
        return { status: 404, data: null, message: `Task ${targetId} not found` };
      }
      this.mockTasks[index] = {
        ...this.mockTasks[index],
        ...body,
      };
      return { status: 200, data: this.mockTasks[index] };
    }

    if (method === "DELETE") {
      const targetId = taskId;
      this.mockTasks = this.mockTasks.filter((t) => t.taskId !== targetId);
      return { status: 200, data: { success: true } };
    }

    return { status: 200, data: this.mockTasks };
  }
}
