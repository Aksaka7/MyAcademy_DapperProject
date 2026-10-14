using DapperApp.Web.DTOs.Products;
using DapperApp.Web.Services.Categories;
using DapperApp.Web.Services.Products;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using System.Threading.Tasks;

namespace DapperApp.Web.Areas.Admin.Controllers
{
    [Area("Admin")]
    public class ProductController(IProductService _productService, ICategoryService _categoryService) : Controller
    {
        public async Task<IActionResult> Index()
        {
            var products = await _productService.GetAllProductsAsync();
            return View(products);
        }

        public async Task<IActionResult> Create()
        {
            await LoadCategoriesAsync();
            return View(new CreateProductDto());
        }


        [HttpPost]
        public async Task<IActionResult> Create(CreateProductDto createProductDto)
        {
            await _productService.CreateProductAsync(createProductDto);
            return RedirectToAction(nameof(Index));
        }


        public async Task<IActionResult> Update(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            var updateProductDto = new UpdateProductDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                Price = product.Price,
                Stock = product.Stock,
                ImageUrl = product.ImageUrl,
                IsActive = product.IsActive,
                CategoryId = product.CategoryId
            };

            await LoadCategoriesAsync(product.CategoryId);
            return View(updateProductDto);
        }

        [HttpPost]
        public async Task<IActionResult> Update(UpdateProductDto updateProductDto)
        {
            await _productService.UpdateProductAsync(updateProductDto);
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        public async Task<IActionResult> Delete(int id)
        {
            await _productService.DeleteProductAsync(id);
            return RedirectToAction(nameof(Index));
        }


        // Formlardaki kategori açılır listesini hazırlar
        private async Task LoadCategoriesAsync(int? selectedCategoryId = null)
        {
            var categories = await _categoryService.GetAllCategoriesAsync();
            ViewBag.Categories = new SelectList(categories, "CategoryId", "Name", selectedCategoryId); 
        }


        [HttpPost]
        public async Task<IActionResult> ChangeStatus(int id)
        {
            await _productService.ChangeProductStatusAsync(id);
            return RedirectToAction(nameof(Index));
        }
    }
}
