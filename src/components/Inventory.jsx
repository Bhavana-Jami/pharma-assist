import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchInventory, buyMedicine } from "../store/inventorySlice"

export default function Inventory({ user, onLogout, onNavigate }) {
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


    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-y-hidden">
            {/* Sidebar - Same as Chat.jsx */}
            {/* <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-200">
                    <h1 className="text-xl font-bold text-blue-700">Pharma Assist Inventory Mangement</h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => onNavigate("chat")}
                        className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        Support Chat
                    </button>
                    <button
                        onClick={() => onNavigate("inventory")}
                        className="w-full text-left px-4 py-2 rounded-lg bg-blue-50 text-blue-700 font-medium"
                    >
                        Inventory
                    </button>
                    {user?.role === "admin" && (
                        <button
                            onClick={() => onNavigate("admin")}
                            className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            Admin Dashboard
                        </button>
                    )}
                </nav>
                <div className="p-4 border-t border-slate-200">
                    <div className="text-sm font-medium">{user?.name}</div>
                    <div className="text-xs text-slate-500 capitalize mb-2">{user?.role}</div>
                    <button onClick={onLogout} className="text-xs text-red-600 hover:underline">
                        Sign Out
                    </button>
                </div>
            </aside> */}

            <main className="flex-1 flex flex-col overflow-hidden max-w-6xl mx-auto space-y-6">
                <header className="h-16 bg-whiteflex items-center justify-between px-8">
                    <div className="py-6 border-b border-slate-200">
                        <h1 className="text-2xl font-bold text-blue-700">Pharma Assist Inventory Mangement</h1>
                    </div>
                    {/* <h2 className="text-lg font-semibold">Inventory Management</h2> */}
                    {/* <div className="flex items-center gap-4 text-sm">
                        <span className="text-slate-500">Warehouse Status:</span>
                        <span className="flex items-center gap-1.5 text-green-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-green-600"></span> Online
                        </span>
                    </div> */}
                </header>

                <div className="flex-1 overflow-auto p-8">
                    <div className="max-w-6xl mx-auto space-y-6">
                        <div className="flex justify-between items-end">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Medicine Stock</h3>
                                <p className="text-slate-500">Monitor and restock pharmaceutical supplies</p>
                            </div>
                            <div className="bg-white p-1 border border-slate-200 rounded-lg flex gap-1">
                                <button className="px-4 py-1.5 text-sm bg-slate-100 rounded-md font-medium">All Items</button>
                                <button className="px-4 py-1.5 text-sm text-slate-500 hover:bg-slate-50 rounded-md">Low Stock</button>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl overflow-y-hidden shadow-sm">
                            <table className="w-full text-left border-collapse overflow-y-hidden">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                            Medicine Name
                                        </th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                            Location
                                        </th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Quantity</th>
                                        {/* <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                            Stock Level
                                        </th> */}
                                        {/* <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th> */}
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {inventory.map((item) => (
                                        <tr key={item.drug + "1212"} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900">{item.drug}</td>
                                            <td className="px-6 py-4 text-sm text-slate-600">{item.location}</td>
                                            <td className="px-6 py-4 text-sm font-mono text-slate-500">{item.quantity}</td>
                                            {/* <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 h-2 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${item.stock < 50 ? "bg-red-500" : "bg-blue-600"}`}
                                                            style={{ width: `${Math.min((item.stock / 500) * 100, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span
                                                        className={`text-sm font-semibold ${item.stock < 50 ? "text-red-600" : "text-slate-700"}`}
                                                    >
                                                        {item.stock}
                                                    </span>
                                                </div>
                                            </td> */}
                                            {/* <td className="px-6 py-4 text-sm text-slate-600">${item.price.toFixed(2)}</td> */}
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleBuy(item.drug)}
                                                    className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm active:scale-95"
                                                >
                                                    Buy
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
