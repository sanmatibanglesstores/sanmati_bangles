import { useParams } from 'react-router-dom';
import Shop from './Shop';

const CategoryPage = () => {
  const { slug } = useParams();
  return <Shop initialCategorySlug={slug} />;
};

export default CategoryPage;
