import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Package } from "lucide-react"
import { fetchInventory, buyMedicine } from "../store/inventorySlice"

export default function Inventory() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { medicines: inventory, loading } = useSelector(
        (state) => state.inventory
    )
    useEffect(() => {
        dispatch(fetchInventory())
    }, [dispatch])

    const handleBuy = (drugName) => {
        dispatch(
            buyMedicine({
                drug: drugName,
                qty: 10,
            })
        )

        alert(`Order placed for 10 units of ${drugName}`)
    }


    const { user } = useSelector((state) => state.auth)
    if (loading) {
        return <div>Loading inventory...</div>
    }
    if (!inventory) {
        return <div>Something went wrong. Please try again later.</div>
    }
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate(user?.role === "warehouse" ? "/warehouse" : "/chat")}
                                className="btn btn-secondary flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Chat
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                    <Package className="w-6 h-6" />
                                    Inventory Management
                                </h1>
                                <p className="text-sm text-gray-600">Monitor and manage pharmaceutical supplies</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="p-6">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-6 flex justify-between items-end">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Medicine Stock</h3>
                            <p className="text-sm text-gray-600">Monitor and restock pharmaceutical supplies</p>
                        </div>
                        <div className="bg-white p-1 border border-gray-200 rounded-lg flex gap-1">
                            <button className="px-4 py-1.5 text-sm bg-gray-100 rounded-md font-medium">All Items</button>
                            <button className="px-4 py-1.5 text-sm text-gray-500 hover:bg-gray-50 rounded-md">Low Stock</button>
                        </div>
                    </div>

                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Medicine Name
                                        </th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Location
                                        </th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Quantity</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                Loading inventory...
                                            </td>
                                        </tr>
                                    ) : inventory.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                No inventory items found
                                            </td>
                                        </tr>
                                    ) : (
                                        inventory.map((item) => (
                                            <tr key={item.drug} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-gray-900">{item.drug}</td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{item.location}</td>
                                                <td className="px-6 py-4 text-sm font-mono text-gray-700">{item.quantity}</td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => handleBuy(item.drug)}
                                                        className="btn btn-primary text-sm"
                                                    >
                                                        Order
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
