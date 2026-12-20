interface ScreenHeaderProps {
  title: string
  subtitle: string
  isLogo?: boolean
}

export const ScreenHeader = ({ title, subtitle, isLogo = false }: ScreenHeaderProps) => (
  <header className={`screen-header ${isLogo ? 'screen-header--logo' : 'plate'}`}>
    <h1>{title}</h1>
    <p className="screen-subtitle">{subtitle}</p>
  </header>
)
