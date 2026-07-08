import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { initializeStorage } from '@/lib/web3storage'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const completeAuth = async () => {
      try {
        await initializeStorage()
        navigate('/dashboard')
      } catch (error) {
        console.error('Auth failed:', error)
        navigate('/')
      }
    }
    completeAuth()
  }, [])

  return <div>Finalisation de l'authentification...</div>
}