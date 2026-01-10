import { useEffect } from "react"
import { onAuthStateChanged } from "firebase/auth"
import { useDispatch } from "react-redux"
import { auth, db } from "../../firebase"
import { doc, getDoc } from "firebase/firestore"
import { setAuthUser, clearAuthUser } from "../store/authSlice"

export default function AuthListener({ children }) {
  const dispatch = useDispatch()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid))
          const role = snap.exists() ? snap.data().role : "pharmacist"

          dispatch(
            setAuthUser({
              uid: user.uid,
              email: user.email,
              role,
            })
          )
        } catch (e) {
          // Fallback: still mark user as authenticated even if role fetch fails
          dispatch(
            setAuthUser({
              uid: user.uid,
              email: user.email,
              role: "pharmacist",
            })
          )
        }
      } else {
        dispatch(clearAuthUser())
      }
    })

    return unsub
  }, [dispatch])

  return children
}
