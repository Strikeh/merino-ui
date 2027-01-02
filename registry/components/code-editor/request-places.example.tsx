import { CodeEditor } from "./code-editor";

const request = `curl https://api.example.com/v1/invoices \\
  --header "Authorization: Bearer YOUR_API_KEY" \\
  --data '{ "customer": "YOUR_CUSTOMER_ID", "days": 30 }'

# The new invoice is listed under the customer:
curl https://api.example.com/v1/customers/YOUR_CUSTOMER_ID/invoices \\
  --header "Authorization: Bearer YOUR_API_KEY"`;

export function Example() {
  return (
    <CodeEditor
      label="Request"
      fileName="create-invoice.sh"
      language="sh"
      defaultValue={request}
      places={[
        { name: "API key", text: "YOUR_API_KEY" },
        { name: "Customer ID", text: "YOUR_CUSTOMER_ID" },
      ]}
    />
  );
}
