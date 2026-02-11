import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Define the shape of our data matching the backend entity
interface Control {
    id: string;
    title: string;
    standard: string;
    control_id: string;
    status: string;
    domain?: string;
}

// Fetch controls from the backend API
async function getControls(): Promise<Control[]> {
    try {
        const res = await fetch('http://localhost:3001/controls', { cache: 'no-store' });
        if (!res.ok) {
            throw new Error('Failed to fetch data');
        }
        return res.json();
    } catch (error) {
        console.error("Failed to fetch controls:", error);
        return []; // Return empty array on error to avoid crashing the page
    }
}

export default async function ControlsPage() {
    const controls = await getControls();

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold tracking-tight">Control Library</h1>
                <Button>Add Control</Button>
            </div>
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">ID</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Standard</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {controls.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                                    No controls found. Make sure the backend is running.
                                </TableCell>
                            </TableRow>
                        ) : (
                            controls.map((control) => (
                                <TableRow key={control.id}>
                                    <TableCell className="font-medium">{control.control_id}</TableCell>
                                    <TableCell>{control.title}</TableCell>
                                    <TableCell>{control.standard}</TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            control.status === "Passing" ? "default" :
                                                control.status === "Failing" ? "destructive" :
                                                    "secondary"
                                        }>
                                            {control.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            )))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
