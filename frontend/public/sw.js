// Service worker de CompaBook: muestra los recordatorios y abre el concepto al tocarlos.
// En iOS, cada push debe mostrar una notificación (si no, Safari retira el permiso).

// Una versión nueva sustituye a la anterior sin esperar a que se cierren las pestañas.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = { title: 'CompaBook', body: '' }
  try {
    data = { ...data, ...event.data.json() }
  } catch {
    // Sin carga útil: se muestra el aviso genérico.
  }
  const options = { body: data.body, icon: '/icon-192.png', data: { url: data.url || '/' } }
  // El mismo `tag` reemplaza el aviso anterior en vez de acumularlos.
  if (data.tag) options.tag = data.tag
  event.waitUntil(self.registration.showNotification(data.title, options))
})

// Solo rutas de la propia web: la URL llega del servidor, pero nunca se abre otra página.
function safeUrl(raw) {
  try {
    const url = new URL(raw || '/', self.location.origin)
    return url.origin === self.location.origin ? url.href : self.location.origin + '/'
  } catch {
    return self.location.origin + '/'
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = safeUrl(event.notification.data && event.notification.data.url)
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
      const open = windows[0]
      if (open) {
        // `navigate` solo funciona con una pestaña controlada por este service worker.
        const moved = await open.navigate(url).catch(() => null)
        if (moved) return moved.focus()
      }
      return self.clients.openWindow(url)
    }),
  )
})
