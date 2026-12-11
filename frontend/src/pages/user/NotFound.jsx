import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const NotFound = () => {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
      <p className="font-serif text-6xl font-bold text-gold">404</p>
      <h1 className="font-serif text-3xl font-bold text-maroon">Page Not Found</h1>
      <p className="text-sm text-ink-muted">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to="/" className="inline-block pt-2">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
};

export default NotFound;
