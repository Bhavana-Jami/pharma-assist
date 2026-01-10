import Chat from "./Chat"

/**
 * Warehouse component - Uses the same Chat interface but with warehouse-specific suggestions
 * Warehouse users will see inventory and stock-related suggestions instead of medication queries
 */
export default function Warehouse() {
  return <Chat userRole="warehouse" />
}
