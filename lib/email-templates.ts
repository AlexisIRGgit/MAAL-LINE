/**
 * Plain HTML emails (table layout + inline styles, so Gmail/Outlook render them).
 * Each template returns subject, html and a text fallback. All interpolated data is escaped.
 */

export type EmailContent = { subject: string; html: string; text: string }

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'https://www.maalline.com').replace(/\/$/, '')

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export const formatMXN = (value: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value)

function button(label: string, href: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:#0A0A0A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:10px">${escapeHtml(label)}</a>`
}

function layout({ preheader, heading, body }: { preheader: string; heading: string; body: string }): string {
  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:0;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F7;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden">
<tr><td style="background:#0A0A0A;padding:22px 28px">
<a href="${SITE_URL}" style="color:#FFFFFF;text-decoration:none;font-size:18px;font-weight:800;letter-spacing:0.18em">MAAL LINE</a>
</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#111827">${escapeHtml(heading)}</h1>
${body}
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #E5E7EB;font-size:12px;color:#9CA3AF">
MAAL LINE · Performance Gear · Guadalajara · <a href="${SITE_URL}" style="color:#6B7280">maalline.com</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}

const p = (html: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#374151">${html}</p>`

type LineItem = { productName: string; variantName: string | null; quantity: number }

function itemsTable(items: LineItem[]): string {
  const rows = items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px;color:#111827">${escapeHtml(item.productName)}${
          item.variantName ? ` <span style="color:#6B7280">(${escapeHtml(item.variantName)})</span>` : ''
        }</td><td align="right" style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px;color:#6B7280">×${item.quantity}</td></tr>`
    )
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px">${rows}</table>`
}

const itemsText = (items: LineItem[]) =>
  items.map((item) => `- ${item.quantity}x ${item.productName}${item.variantName ? ` (${item.variantName})` : ''}`).join('\n')

// ---------- Owner ----------

export function ownerNewOrderEmail(order: {
  orderNumber: string
  total: number
  customer: string
  email: string
  provider: string
  items: LineItem[]
}): EmailContent {
  const adminUrl = `${SITE_URL}/admin/orders?search=${encodeURIComponent(order.orderNumber)}`
  return {
    subject: `💰 Nuevo pedido pagado ${order.orderNumber} · ${formatMXN(order.total)}`,
    html: layout({
      preheader: `${order.customer} pagó ${formatMXN(order.total)} con ${order.provider}`,
      heading: 'Nuevo pedido pagado',
      body:
        p(
          `<strong>${escapeHtml(order.customer)}</strong> (${escapeHtml(order.email)}) pagó <strong>${formatMXN(
            order.total
          )}</strong> con ${escapeHtml(order.provider)}.`
        ) +
        p(`Pedido <strong>${escapeHtml(order.orderNumber)}</strong>`) +
        itemsTable(order.items) +
        button('Ver pedido en el admin', adminUrl),
    }),
    text: `Nuevo pedido pagado ${order.orderNumber}\n${order.customer} (${order.email}) pagó ${formatMXN(order.total)} con ${order.provider}.\n\n${itemsText(order.items)}\n\n${adminUrl}`,
  }
}

export function ownerLowStockEmail(variants: { name: string; sku: string; stock: number }[]): EmailContent {
  const first = variants[0]
  const list = variants
    .map(
      (v) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px;color:#111827">${escapeHtml(v.name)} <span style="color:#9CA3AF">${escapeHtml(
          v.sku
        )}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px;font-weight:600;color:${
          v.stock <= 0 ? '#DC2626' : '#D97706'
        }">${v.stock <= 0 ? 'Agotado' : `Quedan ${v.stock}`}</td></tr>`
    )
    .join('')
  return {
    subject:
      variants.length === 1
        ? `⚠️ Stock bajo: ${first.name} (${first.stock <= 0 ? 'agotado' : `quedan ${first.stock}`})`
        : `⚠️ Stock bajo en ${variants.length} productos`,
    html: layout({
      preheader: 'Algunos productos están por agotarse',
      heading: 'Stock bajo',
      body:
        p('Estos productos llegaron a su mínimo de inventario después de una venta:') +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px">${list}</table>` +
        button('Ver inventario', `${SITE_URL}/admin/inventory`),
    }),
    text: `Stock bajo:\n${variants.map((v) => `- ${v.name} (${v.sku}): ${v.stock <= 0 ? 'agotado' : `quedan ${v.stock}`}`).join('\n')}\n\n${SITE_URL}/admin/inventory`,
  }
}

export function ownerDropWaitlistEmail(signup: { email: string; source: string; total: number }): EmailContent {
  const where = signup.source === 'drop' ? 'la página del Drop 001' : 'el Home'
  return {
    subject: `🔥 Nuevo interesado en el Drop 001 · ${signup.total} en la lista`,
    html: layout({
      preheader: `${signup.email} se unió a la lista de espera`,
      heading: 'Nuevo en la lista del Drop 001',
      body:
        p(`<strong>${escapeHtml(signup.email)}</strong> se unió a la lista de espera desde ${where}.`) +
        p(`Ya van <strong>${signup.total}</strong> ${signup.total === 1 ? 'persona' : 'personas'} en la lista.`) +
        button('Ver la página del drop', `${SITE_URL}/drop`),
    }),
    text: `Nuevo en la lista del Drop 001\n${signup.email} se unió desde ${where}.\nYa van ${signup.total} en la lista.\n\n${SITE_URL}/drop`,
  }
}

// ---------- Customer ----------

export function customerOrderShippedEmail(order: {
  orderNumber: string
  firstName: string | null
  items: LineItem[]
  carrier: string | null
  trackingNumber: string | null
  trackingUrl: string | null
}): EmailContent {
  const greeting = order.firstName ? `¡Hola ${escapeHtml(order.firstName)}!` : '¡Hola!'
  const tracking =
    order.trackingNumber || order.carrier
      ? p(
          `${order.carrier ? `Paquetería: <strong>${escapeHtml(order.carrier)}</strong><br>` : ''}${
            order.trackingNumber ? `Número de rastreo: <strong>${escapeHtml(order.trackingNumber)}</strong>` : ''
          }`
        )
      : ''
  const accountUrl = `${SITE_URL}/cuenta/pedidos`
  return {
    subject: `Tu pedido ${order.orderNumber} va en camino 📦`,
    html: layout({
      preheader: 'Tu pedido ya salió de nuestro almacén',
      heading: 'Tu pedido va en camino',
      body:
        p(`${greeting} Tu pedido <strong>${escapeHtml(order.orderNumber)}</strong> ya salió y va rumbo a tu dirección.`) +
        tracking +
        itemsTable(order.items) +
        (order.trackingUrl ? button('Rastrear mi paquete', order.trackingUrl) : button('Ver mi pedido', accountUrl)),
    }),
    text: `Tu pedido ${order.orderNumber} va en camino.\n${order.carrier ? `Paquetería: ${order.carrier}\n` : ''}${
      order.trackingNumber ? `Rastreo: ${order.trackingNumber}\n` : ''
    }\n${itemsText(order.items)}\n\n${order.trackingUrl || accountUrl}`,
  }
}

/** Dark streetwear welcome email: logo header, textured hero, white CTA, industrial corner marks */
function welcomeLayout(intro: string): string {
  const mark = (text: string, align: 'left' | 'right', size: number) =>
    `<td align="${align}" style="font-family:'Courier New',Courier,monospace;font-size:${size}px;line-height:1;color:#3a3a3a;letter-spacing:2px">${text}</td>`
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>Bienvenido a MAAL LINE</title>
<style>
body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}
img{-ms-interpolation-mode:bicubic;border:0;height:auto;line-height:100%;outline:none;text-decoration:none}
body{margin:0!important;padding:0!important;width:100%!important;background-color:#000000!important}
@media screen and (max-width:600px){
.container{width:100%!important}
.hero-title{font-size:26px!important;line-height:32px!important}
.padding-mobile{padding-left:12px!important;padding-right:12px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">Tu cuenta ya está lista</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;width:100%">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#080808;border:1px solid #1a1a1a">
<tr><td align="center" bgcolor="#000000" style="background-color:#000000;padding:36px 20px 28px;border-bottom:1px solid #161616">
<a href="${SITE_URL}" target="_blank" style="text-decoration:none"><img src="${SITE_URL}/images/email/logo-maal.png" alt="MAAL" width="170" style="display:block;width:170px;max-width:100%;height:auto;color:#ffffff;font-size:28px;font-weight:900;letter-spacing:4px"></a>
</td></tr>
<tr><td bgcolor="#090909" background="${SITE_URL}/images/email/textura.jpg" style="background-color:#090909;background-image:url('${SITE_URL}/images/email/textura.jpg');background-size:cover;background-position:center top;padding:20px 24px 24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${mark('[ ]', 'left', 16)}${mark('+', 'right', 18)}</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" class="padding-mobile" style="padding:36px 32px 0">
<h1 class="hero-title" style="margin:0 0 18px;font-size:32px;line-height:38px;font-weight:900;color:#ffffff;text-transform:uppercase;letter-spacing:1px">¡Bienvenido al equipo!</h1>
<p style="margin:0 0 40px;font-size:16px;line-height:25px;color:#b5b5b5">${intro}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr>
<td align="center" bgcolor="#ffffff" style="background-color:#ffffff;border-radius:6px">
<a href="${SITE_URL}" target="_blank" style="display:inline-block;padding:16px 40px;font-size:15px;font-weight:800;color:#000000;text-decoration:none;text-transform:uppercase;letter-spacing:1px;border-radius:6px">Ver la tienda</a>
</td></tr></table>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="height:120px;font-size:0;line-height:0">&nbsp;</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" style="padding:0 16px 24px">
<p style="margin:0 0 8px;font-size:13px;line-height:20px;color:#7a7a7a">Performance Gear &middot; Stock propio en Guadalajara</p>
<p style="margin:0;font-size:13px;line-height:20px;color:#7a7a7a"><a href="${SITE_URL}" target="_blank" style="color:#999999;text-decoration:none">maalline.com</a>&nbsp;&middot;&nbsp;<a href="https://www.instagram.com/maallinemx/" target="_blank" style="color:#999999;text-decoration:none">@maallinemx</a></p>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${mark('L.', 'left', 15)}${mark('+', 'right', 18)}</tr></table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}

export function customerWelcomeEmail(firstName: string | null): EmailContent {
  const hello = firstName ? `Hola, ${escapeHtml(firstName)}. ` : ''
  return {
    subject: 'Bienvenido a MAAL LINE 🖤',
    html: welcomeLayout(
      `${hello}Tu cuenta en <strong style="color:#ffffff;font-weight:600">MAAL LINE</strong> ya está lista. Sigue tus pedidos, guarda tus direcciones y accede primero a cada drop.`,
    ),
    text: `¡Bienvenido al equipo${firstName ? `, ${firstName}` : ''}!\nTu cuenta en MAAL LINE ya está lista. Sigue tus pedidos, guarda tus direcciones y accede primero a cada drop.\n\nVer la tienda: ${SITE_URL}\n\nPerformance Gear · Stock propio en Guadalajara\nInstagram: @maallinemx`,
  }
}
