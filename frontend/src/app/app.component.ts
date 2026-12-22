import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from "@angular/forms";
import { RouterLink, RouterOutlet, Routes } from "@angular/router";
import { ApiService, Flight, Passenger, CatalogItem } from "./api.service";
@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterOutlet],
  template: `<header>
      <div class="brand">✈ SkyOps <small>Airline Operations</small></div>
      <nav>
        <a routerLink="/checkin">Check-in</a
        ><a routerLink="/inflight">In-flight</a><a routerLink="/admin">Admin</a>
      </nav>
      <label
        >Demo role
        <select [(ngModel)]="role">
          <option>Staff</option>
          <option>Admin</option>
        </select></label
      >
    </header>
    <main><router-outlet></router-outlet></main>
    <footer>
      Demo application • Sample data only • Role switch is not authentication
    </footer>`,
})
export class AppComponent {
  role = "Staff";
}
@Component({
  selector: "app-workspace",
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: ` <section class="hero">
      <div>
        <span class="eyebrow">AIRLINE OPERATIONS</span>
        <h1>
          {{
            mode === "checkin"
              ? "Passenger Check-in"
              : mode === "inflight"
                ? "In-flight Services"
                : "Administration"
          }}
        </h1>
        <p>Manage flights, passengers, seats and onboard services.</p>
      </div>
      <div class="flightpick">
        <label for="flight">Flight schedule</label
        ><select id="flight" [(ngModel)]="flightId" (ngModelChange)="load()">
          <option *ngFor="let f of flights" [ngValue]="f.id">
            {{ f.code }} · {{ f.origin }} → {{ f.destination }} ·
            {{ f.departure }}
          </option>
        </select>
      </div>
    </section>
    <div *ngIf="error" class="alert" role="alert">{{ error }}</div>
    <div *ngIf="message" class="success" role="status">{{ message }}</div>
    <div class="stats">
      <div class="card">
        <span>Passengers</span><strong>{{ passengers.length }}</strong>
      </div>
      <div class="card">
        <span>Checked in</span><strong>{{ checkedCount }}</strong>
      </div>
      <div class="card">
        <span>Wheelchair</span><strong>{{ wheelchairCount }}</strong>
      </div>
      <div class="card">
        <span>Infants</span><strong>{{ infantCount }}</strong>
      </div>
    </div>
    <div class="layout">
      <section class="panel">
        <div class="panelhead">
          <h2>Seat map</h2>
          <span>6 rows · 24 seats</span>
        </div>
        <div class="legend">
          <span>🟩 Checked in</span><span>🟦 Assigned</span
          ><span>🟧 Wheelchair</span><span>🟪 Infant</span>
        </div>
        <div class="seatmap">
          <div *ngFor="let row of rows" class="seatrow">
            <span class="rownum">{{ row }}</span><button
              type="button"
              *ngFor="let col of cols"
              [class]="seatClass(row + col)"
              (click)="seatClick(row + col)"
              [attr.aria-label]="'Seat ' + row + col"
              [title]="seatTitle(row + col)"
            >
              {{ row }}{{ col }}
            </button>
          </div>
        </div>
        <p class="hint">
          Select an assigned seat to check in / undo, or select a passenger
          below to edit details.
        </p>
      </section>
      <section class="panel">
        <div class="panelhead">
          <h2>Passengers</h2>
          <span>{{ filtered.length }} shown</span>
        </div>
        <label class="field"
          >Filter
          <select [(ngModel)]="filter">
            <option value="all">All passengers</option>
            <option value="checked">Checked in</option>
            <option value="pending">Not checked in</option>
            <option value="wheelchair">Wheelchair</option>
            <option value="infant">Infant</option>
            <option value="missing">Missing mandatory info</option>
          </select></label
        >
        <div class="passengers">
          <button
            type="button"
            class="passenger"
            *ngFor="let p of filtered"
            (click)="select(p)"
          >
            <span class="avatar">{{ p.name.charAt(0) }}</span><span
              class="person"
              ><b>{{ p.name }}</b
              ><small
                >{{ p.ancillary || "No ancillary services" }} ·
                {{ p.meal || "Standard" }}</small
              ></span
            ><span class="pill">{{ p.seat }}</span>
          </button>
          <p *ngIf="!filtered.length">No passengers match this filter.</p>
        </div>
        <button
          *ngIf="mode === 'admin'"
          class="primary"
          type="button"
          (click)="newPassenger()"
        >
          + Add passenger
        </button>
      </section>
    </div>
    <section class="panel editor" *ngIf="selected">
      <div class="panelhead">
        <h2>{{ selected.id ? "Edit passenger" : "New passenger" }}</h2>
        <button type="button" (click)="selected = null">Close</button>
      </div>
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="formgrid">
          <label>Name<input formControlName="name" required /></label
          ><label
            >Seat<input
              formControlName="seat"
              placeholder="1A"
              required /></label
          ><label>Passport<input formControlName="passport" /></label
          ><label>Address<input formControlName="address" /></label
          ><label
            >Date of birth<input formControlName="dob" type="date" /></label
          ><label
            >Meal preference<select formControlName="meal">
              <option>Standard</option>
              <option *ngFor="let i of catalog" [hidden]="i.type !== 'MEAL'">
                {{ i.name }}
              </option>
            </select></label
          ><label
            >Ancillary service<select formControlName="ancillary">
              <option value="">None</option>
              <option
                *ngFor="let i of catalog"
                [hidden]="i.type !== 'ANCILLARY'"
              >
                {{ i.name }}
              </option>
            </select></label
          ><label
            >In-flight shop<select formControlName="shopping">
              <option value="">None</option>
              <option *ngFor="let i of catalog" [hidden]="i.type !== 'SHOP'">
                {{ i.name }}
              </option>
            </select></label
          >
        </div>
        <div class="checks">
          <label
            ><input type="checkbox" formControlName="checkedIn" /> Checked
            in</label
          ><label
            ><input type="checkbox" formControlName="wheelchair" />
            Wheelchair</label
          ><label
            ><input type="checkbox" formControlName="infant" /> Infant</label
          >
        </div>
        <button class="primary" type="submit" [disabled]="form.invalid">
          Save changes
        </button>
        <button
          *ngIf="mode === 'admin' && selected.id"
          type="button"
          class="danger"
          (click)="remove()"
        >
          Delete passenger
        </button>
      </form>
    </section>
    <section *ngIf="mode === 'admin'" class="panel">
      <div class="panelhead">
        <h2>Flight service catalog</h2>
        <span>Meals · Ancillary · Shopping</span>
      </div>
      <div class="catalog">
        <div *ngFor="let item of catalog" class="catalogrow">
          <span
            ><b>{{ item.name }}</b
            ><small>{{ item.type }}</small></span
          ><button type="button" (click)="editItem(item)">Edit</button
          ><button type="button" class="danger" (click)="removeItem(item)">
            Delete
          </button>
        </div>
      </div>
      <form class="catalogform" (ngSubmit)="saveItem()">
        <label
          >Type<select name="type" [(ngModel)]="itemForm.type">
            <option>MEAL</option>
            <option>ANCILLARY</option>
            <option>SHOP</option>
          </select></label
        ><label
          >Item name<input
            name="itemname"
            [(ngModel)]="itemForm.name"
            required /></label
        ><button class="primary" type="submit">
          {{ itemForm.id ? "Update" : "Add" }} item
        </button>
      </form>
    </section>`,
})
export class WorkspaceComponent implements OnInit {
  mode: "checkin" | "inflight" | "admin" = "checkin";
  flights: Flight[] = [];
  flightId = 0;
  passengers: Passenger[] = [];
  catalog: CatalogItem[] = [];
  selected: Passenger | null = null;
  filter = "all";
  error = "";
  message = "";
  rows = [1, 2, 3, 4, 5, 6];
  cols = ["A", "B", "C", "D"];
  itemForm: CatalogItem = { type: "MEAL", name: "" };
  form = this.fb.group({
    name: ["", Validators.required],
    seat: ["", [Validators.required, Validators.pattern(/^[1-6][A-D]$/)]],
    checkedIn: [false],
    wheelchair: [false],
    infant: [false],
    passport: [""],
    address: [""],
    dob: [""],
    meal: ["Standard"],
    ancillary: [""],
    shopping: [""],
  });
  constructor(
    private api: ApiService,
    private fb: FormBuilder,
  ) {}
  ngOnInit() {
    const path = location.pathname;
    this.mode = path.includes("admin")
      ? "admin"
      : path.includes("inflight")
        ? "inflight"
        : "checkin";
    this.api.flights().subscribe({
      next: (fs) => {
        this.flights = fs;
        this.flightId = fs[0]?.id || 0;
        if (this.flightId) this.load();
      },
      error: () =>
        (this.error =
          "Cannot connect to Spring Boot. Start backend on port 8080."),
    });
  }
  load() {
    this.selected = null;
    this.error = "";
    this.api.passengers(this.flightId).subscribe({
      next: (p) => (this.passengers = p),
      error: (e) => this.fail(e),
    });
    this.api.catalog(this.flightId).subscribe({
      next: (c) => (this.catalog = c),
      error: (e) => this.fail(e),
    });
  }
  get checkedCount() {
    return this.passengers.filter((p) => p.checkedIn).length;
  }
  get wheelchairCount() {
    return this.passengers.filter((p) => p.wheelchair).length;
  }
  get infantCount() {
    return this.passengers.filter((p) => p.infant).length;
  }
  get filtered() {
    return this.passengers.filter(
      (p) =>
        this.filter === "all" ||
        (this.filter === "checked" && p.checkedIn) ||
        (this.filter === "pending" && !p.checkedIn) ||
        (this.filter === "wheelchair" && p.wheelchair) ||
        (this.filter === "infant" && p.infant) ||
        (this.filter === "missing" && (!p.passport || !p.address || !p.dob)),
    );
  }
  at(seat: string) {
    return this.passengers.find((p) => p.seat === seat);
  }
  seatClass(s: string) {
    const p = this.at(s);
    return (
      "seat " +
      (!p
        ? "empty"
        : p.wheelchair
          ? "wheelchair"
          : p.infant
            ? "infant"
            : p.checkedIn
              ? "checked"
              : "assigned")
    );
  }
  seatTitle(s: string) {
    const p = this.at(s);
    return p
      ? `${p.name} · ${p.checkedIn ? "Checked in" : "Not checked in"}`
      : "Available";
  }
  seatClick(s: string) {
    const p = this.at(s);
    if (!p) {
      this.message =
        "Seat " +
        s +
        " is available. Select a passenger and change their seat.";
      return;
    }
    if (this.mode === "checkin") {
      this.api
        .savePassenger(this.flightId, { ...p, checkedIn: !p.checkedIn })
        .subscribe({
          next: () => {
            this.message = p.name + " check-in updated";
            this.load();
          },
          error: (e) => this.fail(e),
        });
    } else this.select(p);
  }
  select(p: Passenger) {
    this.selected = { ...p };
    this.form.patchValue({
      ...p,
      passport: p.passport || "",
      address: p.address || "",
      dob: p.dob || "",
    });
    document.querySelector(".editor")?.scrollIntoView({ behavior: "smooth" });
  }
  
newPassenger() {
  this.selected = {
    name: '',
    seat: '',
    checkedIn: false,
    wheelchair: false,
    infant: false,
    passport: '',
    address: '',
    dob: '',
    meal: 'Standard',
    ancillary: '',
    shopping: ''
  };

  this.form.reset({
    name: '',
    seat: '',
    checkedIn: false,
    wheelchair: false,
    infant: false,
    passport: '',
    address: '',
    dob: '',
    meal: 'Standard',
    ancillary: '',
    shopping: ''
  });
  
this.form.reset({...this.selected});
}

  
  save() {
  if (!this.selected || this.form.invalid) {
    return;
  }


  const values = this.form.getRawValue();

const passenger = {
  ...this.selected,
  ...values,
  checkedIn: values.checkedIn ?? false,
  wheelchair: values.wheelchair ?? false,
  infant: values.infant ?? false
} as Passenger;

  this.api.savePassenger(this.flightId, passenger).subscribe({
    next: () => {
      this.message = 'Passenger saved';
      this.load();
    },
    error: (error) => this.fail(error)
  });
}
  remove() {
    if (!this.selected?.id || !confirm("Delete this passenger?")) return;
    this.api.deletePassenger(this.selected.id).subscribe({
      next: () => {
        this.message = "Passenger deleted";
        this.load();
      },
      error: (e) => this.fail(e),
    });
  }
  editItem(i: CatalogItem) {
    this.itemForm = { ...i };
  }
  saveItem() {
    if (!this.itemForm.name.trim()) return;
    this.api.saveItem(this.flightId, this.itemForm).subscribe({
      next: () => {
        this.itemForm = { type: "MEAL", name: "" };
        this.message = "Catalog updated";
        this.load();
      },
      error: (e) => this.fail(e),
    });
  }
  removeItem(i: CatalogItem) {
    if (!i.id || !confirm("Delete catalog item?")) return;
    this.api.deleteItem(i.id).subscribe({
      next: () => {
        this.message = "Catalog item deleted";
        this.load();
      },
      error: (e) => this.fail(e),
    });
  }
  fail(e: any) {
    this.error =
      e?.error?.detail ||
      e?.error?.message ||
      "Request failed. Check backend and input.";
  }
}
export const routes: Routes = [
  { path: "", redirectTo: "checkin", pathMatch: "full" },
  { path: "checkin", component: WorkspaceComponent },
  { path: "inflight", component: WorkspaceComponent },
  { path: "admin", component: WorkspaceComponent },
  { path: "**", redirectTo: "checkin" },
];
