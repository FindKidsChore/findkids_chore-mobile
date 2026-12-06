import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";

export async function getGoogleIdToken(
  webClientId: string,
): Promise<string | null> {
  GoogleSignin.configure({ webClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  // An explicit login should let the user choose an account again.
  await GoogleSignin.signOut();
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) return null;
  if (!result.data.idToken) throw new Error("Missing Google ID token");
  return result.data.idToken;
}
