import { verifyJwtScope } from "./jwtDecoder";
import { TaskModel } from "../models/TaskModel";

export class CognitoAuthorizerMiddleware {
  private static mockTasks: TaskModel[] = [
    {
      task_id: "1",
      title_text: "Configurar proyecto con Amplify y React Native",
      description_text: "Establecer la estructura base y la autenticación",
      is_completed: true,
      created_at_iso: new Date().toISOString(),
      owner_user_id: "demo-user-id",
    },
    {
      task_id: "2",
      title_text: "Implementar Autorización por Scopes (AuthZ)",
      description_text: "Verificación de JWT y scopes de Cognito en el middleware",
      is_completed: false,
      created_at_iso: new Date().toISOString(),
      owner_user_id: "demo-user-id",
    },
  ];

  static handleTasksEndpoint(
    authHeader: string | undefined,
    requiredScopes: string[] = ["tasks/read", "aws.cognito.signin.user.admin"],
  ): { status: number; data: any; message?: string } {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return {
        status: 401,
        data: null,
        message: "Header Authorization con formato Bearer no proporcionado (401 Unauthorized)",
      };
    }

    const token = authHeader.split(" ")[1];
    const verification = verifyJwtScope(token, requiredScopes);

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
