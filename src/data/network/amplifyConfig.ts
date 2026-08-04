import { Amplify } from "aws-amplify";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import "react-native-get-random-values";
import "@aws-amplify/rtn-web-browser";
import { ENV } from "../../constants";
import { expoSecureStoreAdapter } from "../datasources/ExpoSecureStoreAdapter";

cognitoUserPoolsTokenProvider.setKeyValueStorage(expoSecureStoreAdapter);

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: ENV.COGNITO_USER_POOL_ID,
      userPoolClientId: ENV.COGNITO_CLIENT_ID,
      identityPoolId: "",
      signUpVerificationMethod: "code",
      loginWith: {
        oauth: {
          domain: ENV.COGNITO_DOMAIN,
          scopes: ["openid", "email", "profile"],
          redirectSignIn: ["com.igmilla.testauthapp://"],
          redirectSignOut: ["com.igmilla.testauthapp://"],
          responseType: "code",
        },
      },
    },
  },
});
