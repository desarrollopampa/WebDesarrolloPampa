export const AGENCY_CONFIG = {
  name: 'Desarrollo Pampa',
  siteUrl: 'https://desarrollopampa.com',
  whatsappNumber: '5493573455898',
  email: 'estudiodesarrollospampa@gmail.com',
  location: 'Córdoba, Argentina',

  buildWhatsAppUrl(message: string): string {
    const cleanNumber = this.whatsappNumber.replace(/[^0-9]/g, '')
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
  },
}
