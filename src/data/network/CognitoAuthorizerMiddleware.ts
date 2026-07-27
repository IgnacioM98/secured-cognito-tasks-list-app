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
    requiredScopes: string[] = ["tasks/read", "aws.cognito.signin.user.admin"],
  ): { status: number; data: any; message?: string } {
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

    return {
      status: 200,
      data: this.mockTasks,
    };
  }
}
