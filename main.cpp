#include <iostream>
#include <string>
#include <limits>
using namespace std;

// Linked List node for products
struct Product {
    int id;
    string name;
    double price;
    int quantity;
    Product* next;
};

// Stack node for sales
struct Sale {
    int productID;
    int quantitySold;
    Sale* next;
};

// Starting pointers
Product* head = NULL;
Sale* top = NULL;

// Find a product using its ID
Product* findProduct(int id) {
    Product* current = head;

    while (current != NULL) {
        if (current->id == id) {
            return current;
        }
        current = current->next;
    }

    return NULL;
}

// Feature 1: Add Products
void addProduct() {
    Product* newProduct = new Product;

    cout << "\nEnter Product ID: ";
    cin >> newProduct->id;

    if (findProduct(newProduct->id) != NULL) {
        cout << "A product with this ID already exists.\n";
        delete newProduct;
        return;
    }

    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    cout << "Enter Product Name: ";
    getline(cin, newProduct->name);

    cout << "Enter Product Price: ";
    cin >> newProduct->price;

    cout << "Enter Product Quantity: ";
    cin >> newProduct->quantity;

    if (newProduct->price < 0 || newProduct->quantity < 0) {
        cout << "Price and quantity cannot be negative.\n";
        delete newProduct;
        return;
    }

    newProduct->next = NULL;

    if (head == NULL) {
        head = newProduct;
    } else {
        Product* current = head;

        while (current->next != NULL) {
            current = current->next;
        }

        current->next = newProduct;
    }

    cout << "\nProduct added successfully!\n";
}

// Feature 2: View Products
void viewProducts() {
    if (head == NULL) {
        cout << "\nNo products available in inventory.\n";
        return;
    }

    Product* current = head;

    cout << "\n----- SHOPTRACK INVENTORY -----\n";

    while (current != NULL) {
        cout << "\nProduct ID: " << current->id;
        cout << "\nName: " << current->name;
        cout << "\nPrice: $" << current->price;
        cout << "\nQuantity: " << current->quantity;
        cout << "\n------------------------------\n";

        current = current->next;
    }
}

// Feature 3: Search Products
void searchProduct() {
    int id;

    cout << "\nEnter Product ID to search: ";
    cin >> id;

    Product* product = findProduct(id);

    if (product == NULL) {
        cout << "\nProduct not found.\n";
    } else {
        cout << "\nProduct found!";
        cout << "\nID: " << product->id;
        cout << "\nName: " << product->name;
        cout << "\nPrice: $" << product->price;
        cout << "\nQuantity: " << product->quantity << "\n";
    }
}

// Feature 4: Record Sales
void recordSale() {
    int id, quantity;

    cout << "\nEnter Product ID: ";
    cin >> id;

    Product* product = findProduct(id);

    if (product == NULL) {
        cout << "Product not found.\n";
        return;
    }

    cout << "Enter Quantity Sold: ";
    cin >> quantity;

    if (quantity <= 0) {
        cout << "Enter a valid quantity.\n";
        return;
    }

    if (quantity > product->quantity) {
        cout << "Not enough stock available.\n";
        return;
    }

    // Reduce product stock
    product->quantity -= quantity;

    // Push sale onto the stack
    Sale* newSale = new Sale;
    newSale->productID = id;
    newSale->quantitySold = quantity;
    newSale->next = top;
    top = newSale;

    cout << "\nSale recorded successfully!\n";
}

// Feature 5: Undo Last Sale
void undoLastSale() {
    if (top == NULL) {
        cout << "\nThere are no sales to undo.\n";
        return;
    }

    Sale* lastSale = top;
    Product* product = findProduct(lastSale->productID);

    if (product != NULL) {
        product->quantity += lastSale->quantitySold;

        cout << "\nLast sale successfully undone!";
        cout << "\nStock has been restored.\n";
    }

    // Remove the most recent sale from the stack
    top = top->next;
    delete lastSale;
}

// Insert a product into the sorted report list
void insertSorted(Product*& sorted, Product* original) {
    Product* copy = new Product;

    copy->id = original->id;
    copy->name = original->name;
    copy->price = original->price;
    copy->quantity = original->quantity;
    copy->next = NULL;

    if (sorted == NULL ||
        copy->quantity < sorted->quantity) {
        copy->next = sorted;
        sorted = copy;
    } else {
        Product* current = sorted;

        while (current->next != NULL &&
               current->next->quantity <= copy->quantity) {
            current = current->next;
        }

        copy->next = current->next;
        current->next = copy;
    }
}

// Feature 6: Low-Stock Report
void lowStockReport() {
    const int LOW_STOCK_LIMIT = 5;

    Product* current = head;
    Product* sorted = NULL;

    // Build a separate list of low-stock products
    while (current != NULL) {
        if (current->quantity <= LOW_STOCK_LIMIT) {
            insertSorted(sorted, current);
        }

        current = current->next;
    }

    if (sorted == NULL) {
        cout << "\nNo low-stock products found.\n";
        return;
    }

    cout << "\n----- LOW STOCK REPORT -----\n";
    cout << "Products with 5 or fewer items:\n";

    current = sorted;

    while (current != NULL) {
        cout << "\nID: " << current->id;
        cout << "\nName: " << current->name;
        cout << "\nQuantity Remaining: "
             << current->quantity;
        cout << "\n---------------------------\n";

        Product* temp = current;
        current = current->next;
        delete temp;
    }
}

// Free memory before closing
void cleanUp() {
    while (head != NULL) {
        Product* temp = head;
        head = head->next;
        delete temp;
    }

    while (top != NULL) {
        Sale* temp = top;
        top = top->next;
        delete temp;
    }
}

// Main Menu
int main() {
    int choice;

    do {
        cout << "\n========== SHOPTRACK ==========\n";
        cout << "1. Add Products\n";
        cout << "2. View Products\n";
        cout << "3. Search Products\n";
        cout << "4. Record Sales\n";
        cout << "5. Undo Last Sale\n";
        cout << "6. Low-Stock Report\n";
        cout << "7. Exit\n";
        cout << "===============================\n";

        cout << "Enter your choice: ";
        cin >> choice;

        switch (choice) {
            case 1:
                addProduct();
                break;

            case 2:
                viewProducts();
                break;

            case 3:
                searchProduct();
                break;

            case 4:
                recordSale();
                break;

            case 5:
                undoLastSale();
                break;

            case 6:
                lowStockReport();
                break;

            case 7:
                cleanUp();
                cout << "\nThank you for using ShopTrack!\n";
                break;

            default:
                cout << "\nInvalid choice. Try again.\n";
        }

    } while (choice != 7);

    return 0;
}1