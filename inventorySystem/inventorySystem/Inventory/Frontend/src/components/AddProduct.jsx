import './AddProduct.css'; // ✅ Import the CSS file

import React, { useState } from 'react';

import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AddProduct() {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("quantity", quantity);
    formData.append("price", price);
    formData.append("description", description);
    if (image) formData.append("image", image);

    axios
      .post("http://localhost:5000/api/inventory", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => navigate("/admin/dashboard/view-products"))
      .catch((error) => {
        console.error("Error adding product", error);
      });
  };

  return (
    <div className="add-product-container">
      <div className="form-card">
        <h2>Add Product</h2>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <label>Name:</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name" />

          <label>Quantity:</label>
          <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Enter quantity" />

          <label>Price:</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Enter price" />

          <label>Description:</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter description"></textarea>

          <label>Image:</label>
          <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />

          <button type="submit">Add Product</button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
