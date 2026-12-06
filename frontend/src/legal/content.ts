// Textos legales (design técnico §10). Marco: República Dominicana, Ley 172-13.
// CompaBook es de uso privado: un grupo pequeño de personas invitadas, sin fines comerciales.

export type LegalKey = 'privacidad' | 'cookies' | 'terminos'
export type Block = string | { list: string[] }

export interface LegalSection {
  id: string
  heading: string
  blocks: Block[]
}

export interface LegalDoc {
  title: string
  intro: string
  sections: LegalSection[]
}

export const LEGAL_KEYS: LegalKey[] = ['privacidad', 'cookies', 'terminos']
export const LEGAL_EMAIL = 'compabook.app@gmail.com'
export const LEGAL_UPDATED = '2026-12-05'

const es: Record<LegalKey, LegalDoc> = {
  privacidad: {
    title: 'Política de privacidad',
    intro:
      'Qué datos guarda CompaBook, para qué los usa, con quién los comparte y cómo puedes verlos o borrarlos. CompaBook es una herramienta de estudio de uso privado: solo pueden usarla personas invitadas, no se vende y no tiene publicidad.',
    sections: [
      {
        id: 'responsable',
        heading: 'Quién es el responsable',
        blocks: [
          `El responsable de tus datos es CompaBook. Para cualquier consulta sobre privacidad escribe a ${LEGAL_EMAIL}.`,
          'Esta política sigue la Ley 172-13 de la República Dominicana sobre protección de datos de carácter personal.',
        ],
      },
      {
        id: 'datos',
        heading: 'Qué datos guardamos',
        blocks: [
          {
            list: [
              'Cuenta: tu correo, tu contraseña guardada como huella cifrada (nunca en texto legible), tu idioma, tu zona horaria y la fecha en que verificaste el correo.',
              'Sesiones: un identificador de sesión cifrado, el tipo de navegador y las fechas de uso, para mantenerte dentro de la app.',
              'Códigos de verificación: se guardan cifrados y caducan a los 15 minutos.',
              'Tus conceptos: el texto que escribes o dictas, su fecha y su estado.',
              'Recordatorios: la hora y los días que eliges y, si activas las notificaciones, la dirección que tu navegador asigna para recibirlas y el tipo de navegador.',
              'Atajo de Siri: los tokens que creas (ver la sección del atajo).',
              'Seguridad: tu dirección IP y tu correo en el registro de intentos de entrada, para frenar abusos. Se borran a los 2 días.',
              'Invitaciones: la lista de correos que pueden crear una cuenta.',
            ],
          },
          'Las fichas que genera la IA y el texto normalizado de cada concepto se guardan aparte y se comparten entre todos los usuarios para no repetir el trabajo. No están ligados a tu cuenta ni dicen quién los pidió. Por eso no escribas datos personales en un concepto.',
        ],
      },
      {
        id: 'finalidad',
        heading: 'Para qué los usamos',
        blocks: [
          {
            list: [
              'Darte acceso a tu cuenta y mantenerla segura.',
              'Generar la explicación de cada concepto y buscar dos videos.',
              'Enviarte los correos de verificación y de recuperación de contraseña.',
              'Enviarte los recordatorios que actives.',
              'Recibir los conceptos que dictas con el atajo de Siri.',
            ],
          },
          'No vendemos tus datos, no mostramos publicidad y no usamos herramientas de analítica ni de seguimiento.',
        ],
      },
      {
        id: 'proveedores',
        heading: 'Con quién los compartimos',
        blocks: [
          'Solo con los servicios que hacen funcionar la app, y solo lo que cada uno necesita:',
          {
            list: [
              'Supabase: aloja la base de datos.',
              'Vercel: aloja la app y guarda registros técnicos de las peticiones durante un tiempo limitado.',
              'Google Gemini: recibe el texto del concepto para escribir la explicación. Se usa el nivel gratuito, en el que Google puede usar ese contenido para mejorar sus productos, incluida la revisión por personas. Nunca recibe tu correo ni otros datos de tu cuenta.',
              'YouTube (Google): recibe el nombre del concepto para buscar los videos. Al abrir un video pasas a YouTube y se aplica su política de privacidad.',
              'Gmail (Google): envía los correos de la app.',
              'El servicio de notificaciones de tu navegador (Apple, Google o Mozilla): recibe el texto de cada recordatorio para hacértelo llegar.',
            ],
          },
          'Algunos de estos servicios guardan los datos fuera de la República Dominicana, sobre todo en Estados Unidos. Al usar CompaBook aceptas esa transferencia, que se limita a lo necesario para darte el servicio.',
        ],
      },
      {
        id: 'siri',
        heading: 'Atajo de Siri',
        blocks: [
          'El atajo te deja añadir conceptos con la voz desde un iPhone. Así funciona:',
          {
            list: [
              'Siri convierte tu voz en texto. Eso lo hace Apple, en tu dispositivo o en sus servidores según tu configuración, y lo rige la política de privacidad de Apple.',
              'El atajo envía a CompaBook solo el texto dictado y tu token. No envía tu voz, tus contactos ni otros datos del teléfono.',
              'El concepto se guarda igual que si lo hubieras escrito en la app.',
            ],
          },
          'Del token guardamos el nombre que le pones, una huella cifrada de su valor y las fechas en que se creó y se usó por última vez. El valor completo solo se muestra una vez, al crearlo. Puedes tener hasta 5 tokens, cada uno añade como máximo 30 conceptos por hora, y puedes revocarlos en Ajustes cuando quieras. Si recuperas la contraseña porque la olvidaste, se revocan todos, y al eliminar la cuenta se borran.',
          'Quien tenga tu token puede añadir conceptos a tu Cuaderno, pero no puede leerlo ni entrar en tu cuenta. Si lo pierdes o cambias de teléfono, revócalo.',
        ],
      },
      {
        id: 'plazos',
        heading: 'Cuánto tiempo los guardamos',
        blocks: [
          {
            list: [
              'Tus datos se guardan mientras tengas la cuenta.',
              'Una sesión que no usas caduca a los 30 días.',
              'Los códigos de verificación se borran al caducar y los registros de intentos, a los 2 días.',
              'Al eliminar tu cuenta se borra al momento todo lo ligado a ella: conceptos, recordatorios, notificaciones, sesiones y tokens. Las copias de seguridad de los proveedores pueden conservarlo durante un tiempo limitado.',
              'Las fichas compartidas no se borran con tu cuenta porque no contienen datos tuyos.',
            ],
          },
        ],
      },
      {
        id: 'derechos',
        heading: 'Tus derechos',
        blocks: [
          'Puedes pedir acceder a tus datos, corregirlos, borrarlos u oponerte a su uso. En la app puedes cambiar tu idioma y tu contraseña, borrar conceptos, revocar tokens y eliminar la cuenta desde Ajustes. Para todo lo demás escribe a ' +
            `${LEGAL_EMAIL}. Responderemos en el plazo que fija la ley.`,
        ],
      },
      {
        id: 'seguridad',
        heading: 'Cómo los protegemos',
        blocks: [
          'Todo viaja cifrado (HTTPS). Las contraseñas, los códigos, las sesiones y los tokens se guardan como huellas cifradas. Solo el servidor de la app accede a la base de datos. Ningún sistema es infalible: si detectamos un problema que afecte a tus datos, te avisaremos.',
        ],
      },
      {
        id: 'menores',
        heading: 'Edad mínima',
        blocks: ['CompaBook es solo para mayores de 18 años. Si sabemos que una cuenta pertenece a un menor, la eliminaremos.'],
      },
      {
        id: 'cambios',
        heading: 'Cambios en esta política',
        blocks: [
          'Si cambiamos algo importante te avisaremos en la app o por correo antes de que se aplique. La fecha de la última actualización está al principio de esta página.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Política de cookies',
    intro:
      'CompaBook usa una sola cookie, la necesaria para mantenerte dentro de la app, y guarda tres preferencias en tu navegador. No hay cookies de publicidad, de analítica ni de terceros, por eso no te pedimos que las aceptes.',
    sections: [
      {
        id: 'cookie',
        heading: 'La cookie de sesión',
        blocks: [
          {
            list: [
              'cb_session: guarda tu sesión para que no tengas que entrar cada vez. Es estrictamente necesaria, solo la lee el servidor de CompaBook (no es accesible desde el código de la página) y caduca a los 30 días sin uso o al cerrar sesión.',
            ],
          },
        ],
      },
      {
        id: 'almacenamiento',
        heading: 'Preferencias en tu navegador',
        blocks: [
          'Estas preferencias se guardan en el almacenamiento local de tu navegador y nunca salen de tu dispositivo:',
          {
            list: [
              'cb_language: el idioma de la app.',
              'cb_theme: el tema oscuro o claro, si no usas el del sistema.',
              'cb_side_collapsed: si plegaste la barra lateral en la computadora.',
            ],
          },
        ],
      },
      {
        id: 'terceros',
        heading: 'Contenido de terceros',
        blocks: [
          'Las miniaturas de los videos se cargan desde los servidores de YouTube sin indicarles desde qué página vienen. Al abrir un video pasas a YouTube, que usa sus propias cookies según su política.',
        ],
      },
      {
        id: 'control',
        heading: 'Cómo borrarlas',
        blocks: [
          'Al cerrar sesión se borra la cookie de sesión. Puedes borrar la cookie y las preferencias desde la configuración de tu navegador; si lo haces, tendrás que volver a entrar y elegir otra vez tus preferencias.',
          `¿Dudas? Escribe a ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
  terminos: {
    title: 'Términos de uso',
    intro:
      'Las reglas para usar CompaBook. CompaBook es una herramienta de estudio de uso privado para un grupo pequeño de personas invitadas, sin fines comerciales. Al crear tu cuenta aceptas estos términos y la política de privacidad.',
    sections: [
      {
        id: 'acceso',
        heading: 'Quién puede usarlo',
        blocks: [
          {
            list: [
              'Solo personas mayores de 18 años que hayan recibido una invitación.',
              'Una cuenta por persona. Tu contraseña y tus tokens son personales: no los compartas.',
              'Eres responsable de lo que se haga con tu cuenta y tus tokens.',
            ],
          },
        ],
      },
      {
        id: 'uso',
        heading: 'Uso permitido',
        blocks: [
          'CompaBook es para tu estudio personal y sin fines comerciales. No está permitido:',
          {
            list: [
              'Intentar entrar en cuentas ajenas o en partes de la app que no son tuyas.',
              'Automatizar el uso por vías distintas al atajo de Siri, o intentar saltarse los límites.',
              'Usarlo para contenido ilegal, ofensivo o que vulnere derechos de otras personas.',
              'Revender el servicio o el contenido que genera.',
            ],
          },
        ],
      },
      {
        id: 'limites',
        heading: 'Límites de uso',
        blocks: [
          'Para que el servicio alcance para todos hay un número máximo de conceptos por persona al día, de hasta 5 tokens de Siri por cuenta y de 30 conceptos por hora con cada token. Estos límites pueden cambiar.',
        ],
      },
      {
        id: 'ia',
        heading: 'Contenido generado por IA',
        blocks: [
          'Las explicaciones las escribe una inteligencia artificial y pueden tener errores o quedar incompletas. Son una ayuda para estudiar, no asesoría profesional: compruébalas antes de tomar decisiones importantes.',
          'Cada explicación se comparte con otras personas que piden el mismo concepto. Los videos son de YouTube y de sus autores; CompaBook no los controla ni responde por su contenido.',
        ],
      },
      {
        id: 'contenido',
        heading: 'Tu contenido',
        blocks: [
          'Lo que escribes o dictas sigue siendo tuyo. Nos das permiso para guardarlo y procesarlo solo para darte el servicio, como explica la política de privacidad. No escribas datos personales ni información sensible en un concepto.',
        ],
      },
      {
        id: 'siri',
        heading: 'Atajo de Siri',
        blocks: [
          'El atajo funciona con la app Atajos de Apple, y su uso se rige también por los términos de Apple. El token que creas da acceso para añadir conceptos a tu Cuaderno: guárdalo como una contraseña y revócalo en Ajustes si lo pierdes o cambias de teléfono. CompaBook no responde por lo que se añada con un token que hayas compartido.',
        ],
      },
      {
        id: 'suspension',
        heading: 'Suspensión y cierre de cuentas',
        blocks: [
          'Podemos suspender o cerrar una cuenta que no cumpla estos términos o que ponga en riesgo el servicio. Tú puedes eliminar tu cuenta cuando quieras desde Ajustes.',
        ],
      },
      {
        id: 'garantias',
        heading: 'Servicio sin garantías',
        blocks: [
          'CompaBook se ofrece tal cual, sin coste y en fase de pruebas. Puede cambiar, fallar, interrumpirse o cerrar. Si cierra, avisaremos con tiempo para que guardes lo que necesites. En la medida que permite la ley, CompaBook no responde por daños derivados de su uso ni de la falta de disponibilidad.',
        ],
      },
      {
        id: 'ley',
        heading: 'Ley aplicable',
        blocks: ['Estos términos se rigen por las leyes de la República Dominicana.'],
      },
      {
        id: 'cambios',
        heading: 'Cambios y contacto',
        blocks: [
          `Si cambiamos algo importante te avisaremos en la app o por correo antes de que se aplique. Para cualquier duda escribe a ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
}

const en: Record<LegalKey, LegalDoc> = {
  privacidad: {
    title: 'Privacy policy',
    intro:
      'What data CompaBook keeps, what it uses it for, who it shares it with and how you can see or delete it. CompaBook is a private study tool: only invited people can use it, it is not sold and it has no ads.',
    sections: [
      {
        id: 'responsable',
        heading: 'Who is responsible',
        blocks: [
          `CompaBook is responsible for your data. For any privacy question write to ${LEGAL_EMAIL}.`,
          'This policy follows Law 172-13 of the Dominican Republic on the protection of personal data.',
        ],
      },
      {
        id: 'datos',
        heading: 'What data we keep',
        blocks: [
          {
            list: [
              'Account: your email, your password stored as an encrypted fingerprint (never readable), your language, your time zone and the date you verified your email.',
              'Sessions: an encrypted session identifier, your browser type and the dates of use, to keep you signed in.',
              'Verification codes: stored encrypted; they expire after 15 minutes.',
              'Your concepts: the text you type or dictate, its date and its status.',
              'Reminders: the time and days you choose and, if you turn on notifications, the address your browser assigns to receive them and your browser type.',
              'Siri shortcut: the tokens you create (see the shortcut section).',
              'Security: your IP address and email in the sign-in attempt log, to stop abuse. Deleted after 2 days.',
              'Invitations: the list of emails allowed to create an account.',
            ],
          },
          'The explanations the AI writes and the normalized text of each concept are stored separately and shared among all users so the work is not repeated. They are not linked to your account and do not say who asked for them. So do not type personal data into a concept.',
        ],
      },
      {
        id: 'finalidad',
        heading: 'What we use it for',
        blocks: [
          {
            list: [
              'Giving you access to your account and keeping it secure.',
              'Writing the explanation of each concept and finding two videos.',
              'Sending verification and password recovery emails.',
              'Sending the reminders you turn on.',
              'Receiving the concepts you dictate with the Siri shortcut.',
            ],
          },
          'We do not sell your data, show ads or use analytics or tracking tools.',
        ],
      },
      {
        id: 'proveedores',
        heading: 'Who we share it with',
        blocks: [
          'Only with the services that make the app work, and only what each one needs:',
          {
            list: [
              'Supabase: hosts the database.',
              'Vercel: hosts the app and keeps technical request logs for a limited time.',
              'Google Gemini: receives the concept text to write the explanation. The free tier is used, under which Google may use that content to improve its products, including review by people. It never receives your email or other account data.',
              'YouTube (Google): receives the concept name to find the videos. When you open a video you go to YouTube and its privacy policy applies.',
              'Gmail (Google): sends the app emails.',
              "Your browser's notification service (Apple, Google or Mozilla): receives the text of each reminder to deliver it.",
            ],
          },
          'Some of these services store data outside the Dominican Republic, mainly in the United States. By using CompaBook you accept that transfer, which is limited to what is needed to provide the service.',
        ],
      },
      {
        id: 'siri',
        heading: 'Siri shortcut',
        blocks: [
          'The shortcut lets you add concepts by voice from an iPhone. This is how it works:',
          {
            list: [
              "Siri turns your voice into text. Apple does that, on your device or on its servers depending on your settings, and Apple's privacy policy applies.",
              'The shortcut sends CompaBook only the dictated text and your token. It does not send your voice, your contacts or other phone data.',
              'The concept is saved just as if you had typed it in the app.',
            ],
          },
          'For each token we keep the name you give it, an encrypted fingerprint of its value and the dates it was created and last used. The full value is shown only once, when you create it. You can have up to 5 tokens, each adds at most 30 concepts per hour, and you can revoke them in Settings at any time. Recovering a forgotten password revokes them all, and deleting your account erases them.',
          'Anyone with your token can add concepts to your Notebook, but cannot read it or sign in to your account. If you lose it or change phones, revoke it.',
        ],
      },
      {
        id: 'plazos',
        heading: 'How long we keep it',
        blocks: [
          {
            list: [
              'Your data is kept while you have an account.',
              'A session you do not use expires after 30 days.',
              'Verification codes are deleted when they expire and sign-in attempt logs after 2 days.',
              "Deleting your account immediately erases everything linked to it: concepts, reminders, notifications, sessions and tokens. Providers' backups may keep it for a limited time.",
              'Shared explanations are not deleted with your account because they contain no data about you.',
            ],
          },
        ],
      },
      {
        id: 'derechos',
        heading: 'Your rights',
        blocks: [
          'You can ask to access, correct or delete your data, or object to its use. In the app you can change your language and password, delete concepts, revoke tokens and delete your account from Settings. For anything else write to ' +
            `${LEGAL_EMAIL}. We will reply within the period set by law.`,
        ],
      },
      {
        id: 'seguridad',
        heading: 'How we protect it',
        blocks: [
          'Everything travels encrypted (HTTPS). Passwords, codes, sessions and tokens are stored as encrypted fingerprints. Only the app server can reach the database. No system is infallible: if we detect a problem that affects your data, we will let you know.',
        ],
      },
      {
        id: 'menores',
        heading: 'Minimum age',
        blocks: ['CompaBook is only for people over 18. If we learn that an account belongs to a minor, we will delete it.'],
      },
      {
        id: 'cambios',
        heading: 'Changes to this policy',
        blocks: [
          'If we change something important we will tell you in the app or by email before it applies. The date of the last update is at the top of this page.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Cookie policy',
    intro:
      'CompaBook uses a single cookie, the one needed to keep you signed in, and stores three preferences in your browser. There are no advertising, analytics or third-party cookies, so we do not ask you to accept them.',
    sections: [
      {
        id: 'cookie',
        heading: 'The session cookie',
        blocks: [
          {
            list: [
              'cb_session: keeps your session so you do not have to sign in every time. It is strictly necessary, only the CompaBook server reads it (page code cannot access it) and it expires after 30 days without use or when you sign out.',
            ],
          },
        ],
      },
      {
        id: 'almacenamiento',
        heading: 'Preferences in your browser',
        blocks: [
          "These preferences are kept in your browser's local storage and never leave your device:",
          {
            list: [
              'cb_language: the app language.',
              'cb_theme: dark or light theme, if you do not follow the system one.',
              'cb_side_collapsed: whether you collapsed the sidebar on a computer.',
            ],
          },
        ],
      },
      {
        id: 'terceros',
        heading: 'Third-party content',
        blocks: [
          'Video thumbnails load from YouTube servers without telling them which page they come from. When you open a video you go to YouTube, which uses its own cookies under its policy.',
        ],
      },
      {
        id: 'control',
        heading: 'How to delete them',
        blocks: [
          "Signing out deletes the session cookie. You can delete the cookie and the preferences from your browser settings; if you do, you will need to sign in and choose your preferences again.",
          `Questions? Write to ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
  terminos: {
    title: 'Terms of use',
    intro:
      'The rules for using CompaBook. CompaBook is a private study tool for a small group of invited people, with no commercial purpose. By creating your account you accept these terms and the privacy policy.',
    sections: [
      {
        id: 'acceso',
        heading: 'Who can use it',
        blocks: [
          {
            list: [
              'Only people over 18 who received an invitation.',
              'One account per person. Your password and tokens are personal: do not share them.',
              'You are responsible for what is done with your account and tokens.',
            ],
          },
        ],
      },
      {
        id: 'uso',
        heading: 'Allowed use',
        blocks: [
          'CompaBook is for your personal study and non-commercial. You may not:',
          {
            list: [
              "Try to access other people's accounts or parts of the app that are not yours.",
              'Automate its use in ways other than the Siri shortcut, or try to get around the limits.',
              "Use it for content that is illegal, offensive or infringes other people's rights.",
              'Resell the service or the content it generates.',
            ],
          },
        ],
      },
      {
        id: 'limites',
        heading: 'Usage limits',
        blocks: [
          'So the service is enough for everyone there is a maximum number of concepts per person per day, up to 5 Siri tokens per account and 30 concepts per hour with each token. These limits may change.',
        ],
      },
      {
        id: 'ia',
        heading: 'AI-generated content',
        blocks: [
          'Explanations are written by artificial intelligence and may contain errors or be incomplete. They are a study aid, not professional advice: check them before making important decisions.',
          "Each explanation is shared with other people who ask for the same concept. Videos belong to YouTube and their authors; CompaBook does not control them and is not responsible for their content.",
        ],
      },
      {
        id: 'contenido',
        heading: 'Your content',
        blocks: [
          'What you type or dictate remains yours. You allow us to store and process it only to provide the service, as the privacy policy explains. Do not type personal data or sensitive information into a concept.',
        ],
      },
      {
        id: 'siri',
        heading: 'Siri shortcut',
        blocks: [
          "The shortcut works with Apple's Shortcuts app, and its use is also governed by Apple's terms. The token you create gives access to add concepts to your Notebook: keep it like a password and revoke it in Settings if you lose it or change phones. CompaBook is not responsible for what is added with a token you shared.",
        ],
      },
      {
        id: 'suspension',
        heading: 'Suspension and closing of accounts',
        blocks: [
          'We may suspend or close an account that does not follow these terms or puts the service at risk. You can delete your account at any time from Settings.',
        ],
      },
      {
        id: 'garantias',
        heading: 'No warranties',
        blocks: [
          'CompaBook is offered as is, free of charge and in a testing phase. It may change, fail, be interrupted or shut down. If it shuts down, we will give notice in advance so you can save what you need. To the extent allowed by law, CompaBook is not liable for damages arising from its use or unavailability.',
        ],
      },
      {
        id: 'ley',
        heading: 'Governing law',
        blocks: ['These terms are governed by the laws of the Dominican Republic.'],
      },
      {
        id: 'cambios',
        heading: 'Changes and contact',
        blocks: [
          `If we change something important we will tell you in the app or by email before it applies. For any question write to ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
}

export function legalDoc(language: string, key: LegalKey): LegalDoc {
  return (language.startsWith('en') ? en : es)[key]
}
