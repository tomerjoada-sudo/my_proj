import { Link, useLocation } from 'react-router-dom';

export default function TopNav({ title, right }) {
  const { pathname } = useLocation();

  const Item = ({ to, label }) => (
    <Link
      to={to}
      className={`nav-link ${pathname === to ? 'active' : ''}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="topnav">
      <div>
        <h2>{title}</h2>
        <div className="topnav-links">
          <Item to="/" label="Feed" />
          <Item to="/friends" label="Friends" />
          <Item to="/profile" label="Profile" />
          <Item to="/chat" label="Chat" />
        </div>
      </div>
      <div>{right}</div>
    </div>
  );
}
