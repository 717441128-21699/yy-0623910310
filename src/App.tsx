import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Monitor } from '@/pages/Monitor';
import { TopicDetail } from '@/pages/TopicDetail';
import { Review } from '@/pages/Review';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Monitor />} />
          <Route path="/topic/:id" element={<TopicDetail />} />
          <Route path="/review" element={<Review />} />
        </Routes>
      </Layout>
    </Router>
  );
}
