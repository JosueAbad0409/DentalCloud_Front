import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { base } from "@env";
@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  get$<T>(path: string) {
    return this.http.get<T>(base + path);
  }
  req<T = unknown>(p: string, method = "GET", body?: unknown) {
    return firstValueFrom(this.http.request<T>(method, base + p, { body }));
  }
  async file(path: string, name: string, preview = false) {
    const blob = await firstValueFrom(
      this.http.get(base + path, { responseType: "blob" }),
    );
    const url = URL.createObjectURL(blob);
    if (
      preview &&
      ["image/jpeg", "image/webp", "image/png", "application/pdf"].includes(
        blob.type,
      )
    ) {
      return { url, type: blob.type };
    }
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return null;
  }
}
