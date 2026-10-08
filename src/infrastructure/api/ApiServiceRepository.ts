import type { Service, ServiceDraft, ServiceStatus } from '../../features/services/domain/entities/Service'
import type { Package, PackageDraft, PackagesSectionConfig } from '../../features/services/domain/entities/Package'
import type { ServiceRepository } from '../../features/services/domain/repositories/ServiceRepository'
import type { ServiceSectionConfig } from '../../features/services/domain/usecases/ServiceDataExchange'
import type { AdminApiService } from './adminApiService'

/** Routes documented Service and Package CRUD through the API while retaining only unavailable section-config operations in the fallback. */
export class ApiServiceRepository implements ServiceRepository {
  private readonly api: AdminApiService
  private readonly fallback: ServiceRepository
  constructor(api: AdminApiService, fallback: ServiceRepository) { this.api = api; this.fallback = fallback }
  async list(status?: ServiceStatus): Promise<Service[]> { return value(await this.api.list<Service>('/admin/services', status ? { status } : {})) }
  async create(draft: ServiceDraft): Promise<Service> { return value(await this.api.create('/admin/services', draft)) }
  async update(id: string, changes: Partial<ServiceDraft>): Promise<Service> { return value(await this.api.update('/admin/services', id, changes)) }
  async publish(id: string): Promise<Service> { return value(await this.api.lifecycle('/admin/services', id, 'publish')) }
  async archive(id: string): Promise<Service> { return value(await this.api.lifecycle('/admin/services', id, 'archive')) }
  async listPackages(serviceId: string): Promise<Package[]> { return value(await this.api.list<Package>('/admin/packages', { serviceId })) }
  async listAllPackages(): Promise<Package[]> { return value(await this.api.list<Package>('/admin/packages')) }
  async createPackage(draft: PackageDraft): Promise<Package> { return value(await this.api.create('/admin/packages', draft)) }
  async updatePackage(id: string, changes: Partial<PackageDraft>): Promise<Package> { return value(await this.api.update('/admin/packages', id, changes)) }
  async publishPackage(id: string): Promise<Package> { return value(await this.api.lifecycle('/admin/packages', id, 'publish')) }
  async archivePackage(id: string): Promise<Package> { return value(await this.api.lifecycle('/admin/packages', id, 'archive')) }
  async deletePackage(id: string): Promise<void> { await this.api.delete('/admin/packages', id) }
  async importManyPackages(packages: Package[]): Promise<Package[]> { return value(await this.api.import<Package, { items: Package[] }>('/admin/packages', packages)).items }
  async importMany(services: Service[]): Promise<Service[]> { return value(await this.api.import<Service, { items: Service[] }>('/admin/services', services)).items }
  async getSectionConfig(): Promise<ServiceSectionConfig> { return this.fallback.getSectionConfig() }
  async saveSectionConfig(config: ServiceSectionConfig): Promise<ServiceSectionConfig> { return this.fallback.saveSectionConfig(config) }
  async getPackagesSectionConfig(): Promise<PackagesSectionConfig> { return this.fallback.getPackagesSectionConfig() }
  async savePackagesSectionConfig(config: PackagesSectionConfig): Promise<PackagesSectionConfig> { return this.fallback.savePackagesSectionConfig(config) }
}

function value<T>(response: { data: T | undefined }): T { if (response.data === undefined) throw new Error('The API returned no data'); return response.data }
