/** Runs before paint to apply stored brand theme and avoid default blue flash. */
export function BrandThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var b=localStorage.getItem('brand');if(b&&['jio','airtel','vi','generic'].indexOf(b)!==-1)document.documentElement.setAttribute('data-brand',b)}catch(e){}})();`,
      }}
    />
  )
}
