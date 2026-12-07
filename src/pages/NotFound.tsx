import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="py-20 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="my-4">This page doesn't exist.</p>
      <Link to="/" className="text-teal-600 underline">
        Back to dashboard
      </Link>
    </div>
  );
};

export default NotFound;
