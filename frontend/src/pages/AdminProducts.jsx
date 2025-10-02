import React, { useState, useEffect } from 'react';
import API from '../api';
import './AdminProducts.css';

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        model: '',
        cameraMegapixels: '',
        description: '',
        imageUrl: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await API.get('/Products');
            setProducts(response.data);
        } catch (err) {
            console.error('Error loading products:', err);
            alert('Failed to load products');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            brand: '',
            model: '',
            cameraMegapixels: '',
            description: '',
            imageUrl: ''
        });
        setIsEditing(false);
        setEditingId(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const dataToSubmit = {
                name: formData.name,
                brand: formData.brand,
                model: formData.model,
                cameraMegapixels: parseInt(formData.cameraMegapixels),
                description: formData.description || '',
                imageUrl: formData.imageUrl || '',
                category: 'Mobile'
            };

            if (isEditing) {
                dataToSubmit.id = editingId;
                await API.put(`/Products/${editingId}`, dataToSubmit);
                alert('Product updated successfully!');
            } else {
                await API.post('/Products', dataToSubmit);
                alert('Product added successfully!');
            }
            
            resetForm();
            loadProducts();
        } catch (err) {
            console.error('Error saving product:', err);
            
            if (err.response?.status === 400) {
                alert('Validation error: Please check all required fields are filled correctly.');
            } else if (err.response?.status === 401) {
                alert('Unauthorized: Please login as admin to manage products.');
            } else {
                alert(`Failed to save product: ${err.response?.data?.message || err.message}`);
            }
        }
    };

    const handleEdit = (product) => {
        setFormData({
            name: product.name,
            brand: product.brand,
            model: product.model,
            cameraMegapixels: product.cameraMegapixels,
            description: product.description || '',
            imageUrl: product.imageUrl || ''
        });
        setIsEditing(true);
        setEditingId(product.id);
        
        document.querySelector('.product-form-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        
        try {
            await API.delete(`/Products/${id}`);
            alert('Product deleted successfully!');
            loadProducts();
        } catch (err) {
            console.error('Error deleting product:', err);
            alert('Failed to delete product');
        }
    };

    return (
        <div className="admin-products">
            <div className="product-form-section">
                <h2>{isEditing ? 'Edit Product' : 'Add New Product'}</h2>
                <form onSubmit={handleSubmit} className="product-form">
                    {/* 2x2 Grid for main fields */}
                    <div className="form-grid-2x2">
                        <div className="form-group">
                            <label htmlFor="productName">Product Name</label>
                            <input
                                type="text"
                                id="productName"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="brandName">Brand</label>
                            <input
                                type="text"
                                id="brandName"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="Enter brand name"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="modelNumber">Model</label>
                            <input
                                type="text"
                                id="modelNumber"
                                name="model"
                                value={formData.model}
                                onChange={handleChange}
                                placeholder="Enter model number"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="cameraMegapixels">Camera (MP)</label>
                            <input
                                type="number"
                                id="cameraMegapixels"
                                name="cameraMegapixels"
                                value={formData.cameraMegapixels}
                                onChange={handleChange}
                                placeholder="48 (0 for accessories)"
                                required
                                min="0"
                                max="200"
                            />
                        </div>
                    </div>

                    {/* Image URL field */}
                    <div className="form-group-full">
                        <label htmlFor="productImage">Image URL</label>
                        <input
                            type="url"
                            id="productImage"
                            name="imageUrl"
                            value={formData.imageUrl}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    {/* Description field */}
                    <div className="form-group-full">
                        <label htmlFor="productDescription">Description</label>
                        <textarea
                            id="productDescription"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Enter product description..."
                        ></textarea>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="form-actions-enhanced">
                        <button type="submit" className="btn-primary">
                            <span className="btn-icon">
                                {isEditing ? '✏️' : '➕'}
                            </span>
                            {isEditing ? 'Update Product' : 'Add Product'}
                        </button>
                        {isEditing && (
                            <button 
                                type="button" 
                                onClick={resetForm}
                                className="btn-secondary"
                            >
                                <span className="btn-icon">❌</span>
                                Cancel
                            </button>
                        )}
                        <button 
                            type="button" 
                            onClick={resetForm}
                            className="btn-ghost"
                        >
                            <span className="btn-icon">🔄</span>
                            Clear Form
                        </button>
                    </div>
                </form>
            </div>

            <div className="products-list-section">
                <h2>Current Products</h2>
                <div className="products-table-container">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Brand</th>
                                <th>Camera (MP)</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.id}>
                                    <td className="product-name-cell">
                                        {product.imageUrl && (
                                            <img 
                                                src={product.imageUrl} 
                                                alt={product.name} 
                                                className="table-product-image"
                                            />
                                        )}
                                        <div className="product-name-info">
                                            <span className="product-name">{product.name}</span>
                                            <span className="product-model">{product.model}</span>
                                        </div>
                                    </td>
                                    <td>{product.brand}</td>
                                    <td className="camera-cell">{product.cameraMegapixels}MP</td>
                                    <td className="actions-cell">
                                        <button 
                                            onClick={() => handleEdit(product)}
                                            className="btn-edit"
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(product.id)}
                                            className="btn-delete"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
