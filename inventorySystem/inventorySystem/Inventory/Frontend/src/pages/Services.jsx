import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Services = ({ cart, setCart }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("userToken") || null;
  const navigate = useNavigate();

  useEffect(() => {
    const getProducts = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/inventory");
        const data = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];
        setProducts(data);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    };
    getProducts();
  }, []);

  const addToCart = async (product) => {
    try {
      if (!token) {
        alert("Please sign in to add items to your cart.");
        navigate("/signin");
        return;
      }

      let updatedCart = [...cart];
      const existingIndex = updatedCart.findIndex(
        (item) => item._id === product._id
      );

      if (existingIndex >= 0) {
        updatedCart[existingIndex].quantity =
          (updatedCart[existingIndex].quantity || 1) + 1;
      } else {
        updatedCart.push({ ...product, quantity: 1 });
      }

      const itemsToSave = updatedCart.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || "",
      }));

      await axios.post(
        "http://localhost:5000/api/cart",
        { items: itemsToSave },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to add to cart:", err);
      alert("Failed to add item to cart.");
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Our Products</h2>
      {loading ? (
        <p style={styles.loading}>Loading products...</p>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <div key={product._id} style={styles.card} className="product-card">
              {product.image && (
                <div style={styles.imageContainer}>
                  <img
                    src={`http://localhost:5000/uploads/${product.image}`}
                    alt={product.name}
                    style={styles.image}
                    className="product-img"
                  />
                </div>
              )}
              <h3 style={styles.name}>{product.name}</h3>
              <p style={styles.price}>₹{product.price}</p>
              <p style={styles.desc}>{product.description}</p>
              <button onClick={() => addToCart(product)} style={styles.button}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Extra hover CSS */}
      <style>
        {`
          .product-card {
            transition: all 0.3s ease-in-out;
          }
          .product-card:hover {
            border: 2px solid #2874f0;
            box-shadow: 0 6px 20px rgba(0,0,0,0.15);
            transform: translateY(-5px);
          }
          .product-img {
            transition: transform 0.3s ease-in-out;
          }
          .product-card:hover .product-img {
            transform: scale(1.08);
          }
        `}
      </style>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "1300px",
    margin: "0 auto",
    padding: "30px 20px",
    backgroundColor: "#f1f3f6", // Flipkart bg gray
  },
  title: {
    fontSize: "30px",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: "25px",
    color: "#2874f0", // Flipkart blue
  },
  loading: {
    textAlign: "center",
    fontSize: "18px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "20px",
  },
  card: {
    padding: "15px",
    borderRadius: "10px",
    backgroundColor: "#fff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    textAlign: "center",
    cursor: "pointer",
  },
  imageContainer: {
    height: "220px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
  },
  image: {
    maxWidth: "100%",
    maxHeight: "220px",
    objectFit: "contain",
  },
  name: {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "6px",
    color: "#111",
    minHeight: "40px",
  },
  price: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#b12704",
    margin: "5px 0",
  },
  desc: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "12px",
    minHeight: "40px",
  },
  button: {
    padding: "10px 15px",
    backgroundColor: "#fb641b", // Flipkart orange
    color: "#fff",
    fontWeight: "600",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
};

export default Services;
