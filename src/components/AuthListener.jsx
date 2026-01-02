import { useEffect } from "react"
import { onAuthStateChanged } from "firebase/auth"
import { useDispatch } from "react-redux"
import { auth } from "../../firebase"
import { setAuthUser, clearAuthUser } from "../store/authSlice"

export default function AuthListener({ children }) {
  const dispatch = useDispatch()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        dispatch(setAuthUser({ uid: user.uid, email: user.email }))
      } else {
        dispatch(clearAuthUser())
      }
    })


    return unsub
  }, [dispatch])

  return children
}
