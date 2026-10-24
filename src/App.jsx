// The map of the whole store: which page appears at which address.
// Shop pages sit inside <Layout> (header with navigation). Checkout steps 2–4 sit inside
// <CheckoutLayout> (navigation hidden, so the shopper stays on one task).
// Each step has its own address, so the browser Back button moves between steps as expected.
import { Navigate, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import CheckoutLayout from './components/CheckoutLayout.jsx'
import Home from './pages/Home.jsx'
import Category from './pages/Category.jsx'
import Search from './pages/Search.jsx'
import Product from './pages/Product.jsx'
import Basket from './pages/Basket.jsx'
import Delivery from './pages/checkout/Delivery.jsx'
import Payment from './pages/checkout/Payment.jsx'
import Review from './pages/checkout/Review.jsx'
import Orders from './pages/Orders.jsx'
import OrderDetails from './pages/OrderDetails.jsx'
import Help from './pages/Help.jsx'
import NotFound from './pages/NotFound.jsx'
import StyleGuide from './pages/StyleGuide.jsx'
import StudyDashboard from './study/StudyDashboard.jsx'
import StudyRun from './study/StudyRun.jsx'
// Phone layout rules come last, so they win over the component styles above
import './styles/phone.css'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/search" element={<Search />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/basket" element={<Basket />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="/help" element={<Help />} />
        <Route path="/styleguide" element={<StyleGuide />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Usability study (not linked from the store): researcher menu and participant screens */}
      <Route path="/study" element={<StudyDashboard />} />
      <Route path="/study/run" element={<StudyRun />} />

      <Route path="/checkout" element={<CheckoutLayout />}>
        <Route index element={<Navigate to="delivery" replace />} />
        <Route path="delivery" element={<Delivery />} />
        <Route path="payment" element={<Payment />} />
        <Route path="review" element={<Review />} />
      </Route>
    </Routes>
  )
}
