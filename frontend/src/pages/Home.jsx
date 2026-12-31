import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaGoogle } from "react-icons/fa";
import ArtifactPanel from "../components/ArtifactPanel";
import ChatArea from "../components/ChatArea";
import Sidebar from "../components/Sidebar";
import api from "../utils/axios";
import { setUserData } from "../redux/user.slice";
import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import { auth, googleProvider } from "../../firebase";

function getGoogleSignInErrorMessage(error) {
  if (error?.code === "auth/unauthorized-domain") {
    return "Firebase rejected this host. In Firebase Console, add localhost (without a port) under Authentication > Settings > Authorized domains, then reload http://localhost:5174.";
  }

  return `Google sign-in failed${error?.code ? ` (${error.code})` : ""}. Check that Google sign-in is enabled in Firebase Authentication and try again.`;
}

function Home() {
  const { userData } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const [loginError, setLoginError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const login = useCallback(async (token) => {
    try {
      const { data } = await api.post("/api/auth/login", { token });
      dispatch(setUserData(data.user));
      setLoginError("");
    } catch (error) {
      console.error("Failed to create a CortexAI session after Google sign-in.", error);
      setLoginError("Google sign-in succeeded, but CortexAI could not create your session. Check the backend connection.");
    }
  }, [dispatch]);

  useEffect(() => {
    let isMounted = true;

    const completeRedirectSignIn = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!result || !isMounted) return;

        setIsSigningIn(true);
        await login(await result.user.getIdToken());
      } catch (error) {
        console.error("Google redirect sign-in failed.", error);
        if (isMounted) setLoginError(getGoogleSignInErrorMessage(error));
      } finally {
        if (isMounted) setIsSigningIn(false);
      }
    };

    completeRedirectSignIn();

    return () => {
      isMounted = false;
    };
  }, [login]);

  const handleGoogleLogin = async () => {
    setLoginError("");
    setIsSigningIn(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      await login(await result.user.getIdToken());
    } catch (error) {
      if (error?.code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          console.error("Google redirect sign-in failed.", redirectError);
          setLoginError(getGoogleSignInErrorMessage(redirectError));
        }
      } else {
        console.error("Google sign-in failed.", error);
        setLoginError(getGoogleSignInErrorMessage(error));
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
<div className="h-screen flex bg-[#0d0f14] text-white overflow-hidden">
      <Sidebar />
      <ChatArea />
      <ArtifactPanel />

      {!userData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5">

            <div className="flex flex-col gap-1">
              <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">Welcome to CortexAI</h2>
              <p className="text-[13px] text-slate-500">Please login to continue using the app.</p>
            </div>

            {loginError && (
  <p role="alert" className="text-[13px] text-red-400">
    {loginError}
  </p>
            )}

            <button
  onClick={handleGoogleLogin}
  disabled={isSigningIn}
  className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-white bg-gradient-to-br from-indigo-500 to-violet-700 hover:from-indigo-400 hover:to-violet-600 active:from-indigo-600 active:to-violet-800 border border-indigo-500/30 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
>
  <FaGoogle size={15} className="text-white" />
  {isSigningIn ? "Signing in..." : "Continue with Google"}
</button>

          </div>
        </div>
      )}
    </div>
  );
}

export default Home;