import { useLocation } from 'react-router';

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <section>
      <h2>404: Not Found</h2>
      <p>You opened {pathname}</p>      
    </section>
  );
}
