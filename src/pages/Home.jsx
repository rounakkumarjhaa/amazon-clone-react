import ProductListing from "../components/ProductListing";
import Slider from "../components/Slider";

export default function Home() {
  return (
    <div className="pb-6">
      <Slider />
      <ProductListing />
    </div>
  );
}
