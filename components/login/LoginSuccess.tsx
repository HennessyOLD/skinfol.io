"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

const LoginSuccess = () => {
  const router = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const steamid = params.get("steamid")
    const username = params.get("username")
    const avatar = params.get("avatar")

    if (steamid && username && avatar) {
      localStorage.setItem(
        "user",
        JSON.stringify({ steamid, username, avatar })
      )
      localStorage.setItem("user_id", steamid)
      router.replace("/")
    } else {
      router.replace("/?loginError=1")
    }
  }, [])

  return (
    <p className="text-white text-center mt-10">
      Вход через Steam...
    </p>
  )
}

export default LoginSuccess
