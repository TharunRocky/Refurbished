'use client';

import { useState, useEffect } from 'react';
import { getSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tabs, TabsContent, TabsList, TabsTrigger
} from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Laptop, Plus, Pencil,
  Trash2, Package, Users, ArrowLeft
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  /* ======================
     AUTH + INIT
  ====================== */
  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const session = await getSession();

    if (!session || session.user.role !== 'admin') {
      window.location.href = '/';
      return;
    }

    setUser(session.user);
    loadProducts();
    loadOrders();
  //  loadUsers();
  };

  /* ======================
     LOAD DATA (DB)
  ====================== */
  const loadProducts = async () => {
    const res = await fetch('/api/products');
    if (res.ok) setProducts(await res.json());
  };

  const loadOrders = async () => {
    const res = await fetch('/api/admin/orders');
    if (res.ok) setOrders(await res.json());
  };

  // const loadUsers = async () => {
  //   const res = await fetch('/api/users');
  //   if (res.ok) setUsers(await res.json());
  // };

  /* ======================
     PRODUCT SUBMIT
  ====================== */
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const productData = {
      name: formData.get('name'),
      fullName: formData.get('fullName'), //
      brand: formData.get('brand'),
      processor: formData.get('processor'),
      ram: formData.get('ram'),
      storage: formData.get('storage'),
      graphics: formData.get('graphics'), //
      screen: formData.get('screen'), 
      price: Number(formData.get('price')),
      originalPrice: Number(formData.get('originalPrice')),
      warranty: formData.get('warranty'),
      category: formData.get('category'),
      inStock : true,
      rating: formData.get('rating'),
      review: formData.get('review'), 
      // isHot: formData.get('isHot'), //
      // isSale: formData.get('isSale'), //
      condition: formData.get('condition'),
      description: formData.get('description'), 
      stock: Number(formData.get('stock')),
      image:
        formData.get('image') ||
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
    };

    const res = await fetch(
      editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/products',
      {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      }
    );

    if (!res.ok) {
      toast({ title: 'Failed to save product', variant: 'destructive' });
      return;
    }

    toast({ title: editingProduct ? 'Product updated' : 'Product added' });
    setIsProductDialogOpen(false);
    setEditingProduct(null);
    loadProducts();
  };

  /* ======================
     DELETE PRODUCT
  ====================== */
  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure?')) return;

    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    });

    if (res.ok) {
      toast({ title: 'Product deleted' });
      loadProducts();
    }
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setIsProductDialogOpen(true);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  /* ======================
     UI (UNCHANGED)
  ====================== */
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => (window.location.href = '/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Laptop className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold">Admin Panel</span>
            </div>
          </div>
          <Badge variant="secondary">{user.email}</Badge>
        </div>
      </header>

      <div className="container py-8">
        <Tabs defaultValue="products" className="space-y-4">
          <TabsList>
            <TabsTrigger value="products">
              <Package className="h-4 w-4 mr-2" /> Products
            </TabsTrigger>
            <TabsTrigger value="orders">
              <Package className="h-4 w-4 mr-2" /> Orders
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" /> Users
            </TabsTrigger>
          </TabsList>

          {/* PRODUCTS */}
          <TabsContent value="products">
            <Card>
              <CardHeader className="flex flex-row justify-between">
                <div>
                  <CardTitle>Product Management</CardTitle>
                  <CardDescription>Add, edit, or remove products</CardDescription>
                </div>
                <Button onClick={() => { setEditingProduct(null); setIsProductDialogOpen(true); }}>
                  <Plus className="h-4 w-4 mr-2" /> Add Product
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Specs</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.name}</TableCell>
                        <TableCell>{p.brand}</TableCell>
                        <TableCell>{p.processor} | {p.ram}</TableCell>
                        <TableCell>₹{p.price}</TableCell>
                        <TableCell>{p.stock}</TableCell>
                        <TableCell className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEditDialog(p)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteProduct(p.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ORDERS */}
          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell>{o.trackingId}</TableCell>
                        <TableCell>{o.user}</TableCell>
                        <TableCell>₹{o.total}</TableCell>
                        <TableCell><Badge>{o.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* USERS */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Users</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge>{u.role}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* PRODUCT DIALOG */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription>Fill product details</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleProductSubmit} className="grid grid-cols-2 gap-4">
            {['name','brand','processor','ram','storage','warranty','condition','image','screen','category','rating','review','graphic'].map((f) => (
              <div key={f}>
                <Label>{f}</Label>
                <Input name={f} defaultValue={editingProduct?.[f]} />
              </div>
            ))}
            {/* <Label htmlFor="price">Price (₹)</Label>
            <Input name="price" type="number" placeholder="Price" defaultValue={editingProduct?.price} />
            <Label htmlFor="originalPrice">Original Price (₹)</Label>
            <Input name="originalPrice" type="number" placeholder="Original Price" defaultValue={editingProduct?.originalPrice} /> */}
            {/* <Input name="stock" type="number" placeholder="Stock" defaultValue={editingProduct?.stock || 10} /> */}
            {/* <textarea name="description" id="description" defaultValue={editingProduct?.description || ""} placeholder="Enter Product Description" /> */}
            <div>
  <Label htmlFor="price">Price (₹)</Label>
  <Input
    id="price"
    name="price"
    type="number"
    defaultValue={editingProduct?.price}
  />
</div>

            <div>
  <Label htmlFor="originalPrice">Original Price (₹)</Label>
  <Input
    id="originalPrice"
    name="originalPrice"
    type="number"
    defaultValue={editingProduct?.originalPrice}
  />
</div>

            <div className="col-span-2">
              <Label htmlFor="description">Product Description</Label>
              <textarea
                id="description"
                name="description"
                defaultValue={editingProduct?.description || ""}
                placeholder="Enter Product Description"
                className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
              />
          </div>
            <div className="col-span-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsProductDialogOpen(false)}>Cancel</Button>
              <Button type="submit">{editingProduct ? 'Update' : 'Add'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
