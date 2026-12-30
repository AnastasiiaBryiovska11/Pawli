import { startGoogle } from "../lib/google";
import { useAuth } from "./useAuth";
import { useForm } from "./useForm";

/** Надсилання форми: спільне для входу й реєстрації. */
export function useAuthForm(path: string) {
  const { signIn } = useAuth();
  const { message, sending, run, handleSubmit } = useForm((data) => signIn(path, data));

  const handleGoogle = () => run(startGoogle);

  return { message, sending, handleSubmit, handleGoogle };
}
