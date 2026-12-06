import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import AuthProvider from './auth/AuthProvider'
import { PublicOnly, RequireAuth } from './auth/guards'
import AuthLayout from './components/AuthLayout'
import Layout from './components/Layout'
import Home from './pages/Home'
import Welcome from './pages/Welcome'

const RELOADED = 'cb_chunk_reload'

// Cada pantalla se descarga al abrirla. Si falla porque hay una versión nueva publicada (los
// archivos viejos ya no existen), se recarga la página una sola vez para traer la nueva.
function page(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() =>
    load()
      .then((module) => {
        sessionStorage.removeItem(RELOADED)
        return module
      })
      .catch((error: unknown) => {
        if (!sessionStorage.getItem(RELOADED)) {
          sessionStorage.setItem(RELOADED, '1')
          window.location.reload()
        }
        throw error
      }),
  )
}

const Concept = page(() => import('./pages/Concept'))
const ForgotPassword = page(() => import('./pages/ForgotPassword'))
const Legal = page(() => import('./pages/Legal'))
const Login = page(() => import('./pages/Login'))
const NotFound = page(() => import('./pages/NotFound'))
const Notebook = page(() => import('./pages/Notebook'))
const Register = page(() => import('./pages/Register'))
const ResetPassword = page(() => import('./pages/ResetPassword'))
const Settings = page(() => import('./pages/Settings'))
const SiriGuide = page(() => import('./pages/SiriGuide'))
const Verify = page(() => import('./pages/Verify'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="loading" role="status" aria-busy="true" />}>
        <Routes>
          {/* Sin sesión: si ya hay sesión, se va al inicio. */}
          <Route element={<PublicOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="bienvenida" element={<Welcome />} />
              <Route path="entrar" element={<Login />} />
              <Route path="registro" element={<Register />} />
              <Route path="verificar" element={<Verify />} />
              <Route path="recuperar" element={<ForgotPassword />} />
              <Route path="restablecer" element={<ResetPassword />} />
            </Route>
          </Route>

          {/* Con sesión: sin ella, se va a la bienvenida. */}
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="cuaderno" element={<Notebook />} />
              <Route path="cuaderno/:id" element={<Concept />} />
              <Route path="ajustes" element={<Settings />} />
              <Route path="ajustes/siri" element={<SiriGuide />} />
            </Route>
          </Route>

          {/* Los textos legales se leen con y sin sesión. */}
          <Route element={<AuthLayout wide />}>
            <Route path="legal/:doc" element={<Legal />} />
          </Route>

          <Route element={<AuthLayout />}>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
