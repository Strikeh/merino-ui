"use client";

import { useState } from "react";
import * as Cart from "../table/table";
import { NumberField } from "./number-field";

const products = [
  { id: "mug", name: "Mug", price: 12 },
  { id: "tote", name: "Tote bag", price: 18 },
];

export function Example() {
  const [quantities, setQuantities] = useState<Record<string, number>>({ mug: 2, tote: 1 });
  return (
    <div className="w-full max-w-md">
      <Cart.Table aria-label="Cart">
        <Cart.TableHeader>
          <Cart.TableRow>
            <Cart.TableHead>Product</Cart.TableHead>
            <Cart.TableHead>Quantity</Cart.TableHead>
            <Cart.TableHead align="end">Total</Cart.TableHead>
          </Cart.TableRow>
        </Cart.TableHeader>
        <Cart.TableBody>
          {products.map(({ id, name, price }) => (
            <Cart.TableRow key={id}>
              <Cart.TableCell>{name}</Cart.TableCell>
              <Cart.TableCell>
                <NumberField
                  size="sm"
                  label={`Quantity of ${name}`}
                  value={quantities[id] ?? 0}
                  onValueChange={(next) => setQuantities({ ...quantities, [id]: next ?? 0 })}
                  min={0}
                  max={99}
                  className="w-28 pointer-coarse:w-30 *:data-[slot=number-field-label]:sr-only"
                />
              </Cart.TableCell>
              <Cart.TableCell numeric>€{price * (quantities[id] ?? 0)}</Cart.TableCell>
            </Cart.TableRow>
          ))}
        </Cart.TableBody>
      </Cart.Table>
    </div>
  );
}
