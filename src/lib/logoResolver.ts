// Maps DB logo_url paths to imported assets
import hdfcLogo from '@/assets/logos/hdfc.png'
import hdfcCreditCardLogo from '@/assets/logos/hdfc-credit-card.png'
import hdfcHomeLoanLogo from '@/assets/logos/hdfc-home-loan.jpg'
import apolloLogo from '@/assets/logos/apollo.png'
import amazonLogo from '@/assets/logos/amazon.jpeg'
import iciciLogo from '@/assets/logos/icici.jpeg'
import swiggyLogo from '@/assets/logos/swiggy.png'
import myntraLogo from '@/assets/logos/myntra.png'
import sbiLogo from '@/assets/logos/sbi.png'
import axisLogo from '@/assets/logos/axis.png'
import kotakLogo from '@/assets/logos/kotak.png'
import bajajFinservLogo from '@/assets/logos/bajaj-finserv.png'
import licLogo from '@/assets/logos/lic.png'
import maxHealthcareLogo from '@/assets/logos/max-healthcare.png'
import fortisLogo from '@/assets/logos/fortis.png'
import manipalLogo from '@/assets/logos/manipal.png'
import medantaLogo from '@/assets/logos/medanta.png'
import narayanaHealthLogo from '@/assets/logos/narayana-health.png'
import { assetSrc } from '@/lib/assetSrc'

const logoMap: Record<string, string> = {
  '/logos/hdfc.png': assetSrc(hdfcLogo),
  '/logos/hdfc-credit-card.png': assetSrc(hdfcCreditCardLogo),
  '/logos/hdfc-home-loan.jpg': assetSrc(hdfcHomeLoanLogo),
  '/logos/apollo.png': assetSrc(apolloLogo),
  '/logos/amazon.jpeg': assetSrc(amazonLogo),
  '/logos/icici.jpeg': assetSrc(iciciLogo),
  '/logos/swiggy.png': assetSrc(swiggyLogo),
  '/logos/myntra.png': assetSrc(myntraLogo),
  '/logos/sbi.png': assetSrc(sbiLogo),
  '/logos/axis.png': assetSrc(axisLogo),
  '/logos/kotak.png': assetSrc(kotakLogo),
  '/logos/bajaj-finserv.png': assetSrc(bajajFinservLogo),
  '/logos/lic.png': assetSrc(licLogo),
  '/logos/max-healthcare.png': assetSrc(maxHealthcareLogo),
  '/logos/fortis.png': assetSrc(fortisLogo),
  '/logos/manipal.png': assetSrc(manipalLogo),
  '/logos/medanta.png': assetSrc(medantaLogo),
  '/logos/narayana-health.png': assetSrc(narayanaHealthLogo),
}

export function resolveLogoUrl(dbPath: string | null): string {
  if (!dbPath) return ''
  return logoMap[dbPath] ?? dbPath
}

export { assetSrc }
