import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // A link such as /#programs goes to its section; the browser looks for it
    // before React has rendered the page, so it can't do this itself.
    const id = window.location.hash.slice(1);
    const section = id ? document.getElementById(id) : null;
    if (section) section.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
