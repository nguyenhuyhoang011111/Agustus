================================================================================
           DEPENDENCY INJECTION (DI) TRONG .NET CORE VÀ .NET FRAMEWORK
================================================================================

1. DEPENDENCY INJECTION LÀ GÌ?
────────────────────────────────
DI là một design pattern giúp đảo ngược việc kiểm soát (Inversion of Control - IoC).
Thay vì class tự tạo dependency, dependency được "tiêm" từ bên ngoài vào.

Ví dụ KHÔNG dùng DI (tight coupling):

    public class OrderService {
        private readonly EmailService _emailService = new EmailService(); // ❌ Tự tạo
        public void PlaceOrder() {
            _emailService.SendEmail("Order placed!");
        }
    }

Ví dụ CÓ dùng DI (loose coupling):

    public interface IEmailService {
        void SendEmail(string message);
    }

    public class EmailService : IEmailService {
        public void SendEmail(string message) {
            Console.WriteLine($"Sending email: {message}");
        }
    }

    public class OrderService {
        private readonly IEmailService _emailService;
        public OrderService(IEmailService emailService) {  // ✅ Tiêm từ bên ngoài
            _emailService = emailService;
        }
        public void PlaceOrder() {
            _emailService.SendEmail("Order placed!");
        }
    }

3 loại Injection:
  - Constructor Injection  → Phổ biến nhất, tiêm qua constructor
  - Method Injection       → Tiêm qua parameter của method
  - Property Injection     → Tiêm qua setter property


================================================================================
2. DI TRONG .NET CORE (HỖ TRỢ TRỰC TIẾP - BUILT-IN)
================================================================================

.NET Core có DI Container tích hợp sẵn qua Microsoft.Extensions.DependencyInjection.

─── 3 Lifetime đăng ký ───

  AddTransient<T>()   → Tạo instance MỚI mỗi lần request
  AddScoped<T>()      → Tạo MỘT instance cho mỗi HTTP request (scope)
  AddSingleton<T>()   → Tạo MỘT instance duy nhất cho toàn bộ app

─── Cách sử dụng trong ASP.NET Core ───

// Program.cs (.NET 6+)
var builder = WebApplication.CreateBuilder(args);

// Đăng ký services
builder.Services.AddTransient<IEmailService, EmailService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<ICacheService, RedisCacheService>();

var app = builder.Build();
app.Run();

// Controller - tự động inject qua constructor
public class OrderController : ControllerBase {
    private readonly IOrderService _orderService;

    public OrderController(IOrderService orderService) {  // Auto-injected!
        _orderService = orderService;
    }

    [HttpPost]
    public IActionResult Create() {
        _orderService.PlaceOrder();
        return Ok();
    }
}

─── Console App (.NET Core) ───

using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddTransient<IEmailService, EmailService>();
services.AddTransient<OrderService>();

var provider = services.BuildServiceProvider();
var orderService = provider.GetRequiredService<OrderService>();
orderService.PlaceOrder();


================================================================================
3. .NET FRAMEWORK CÓ HỖ TRỢ DI KHÔNG?
================================================================================

❌ KHÔNG có DI Container tích hợp sẵn.
✅ NHƯNG có thể dùng thư viện bên thứ 3:

─── Cách 1: Autofac (phổ biến nhất) ───

// Install: Install-Package Autofac
// Install: Install-Package Autofac.Mvc5  (cho ASP.NET MVC)

var builder = new ContainerBuilder();
builder.RegisterType<EmailService>().As<IEmailService>();
builder.RegisterType<OrderService>();

// ASP.NET MVC integration
builder.RegisterControllers(typeof(MvcApplication).Assembly);
var container = builder.Build();
DependencyResolver.SetResolver(new AutofacDependencyResolver(container));

─── Cách 2: Unity Container ───

// Install: Install-Package Unity
// Install: Install-Package Unity.Mvc5

var container = new UnityContainer();
container.RegisterType<IEmailService, EmailService>();

// ASP.NET MVC integration
DependencyResolver.SetResolver(new UnityDependencyResolver(container));

─── Cách 3: Ninject ───

// Install: Install-Package Ninject
// Install: Install-Package Ninject.MVC5

var kernel = new StandardKernel();
kernel.Bind<IEmailService>().To<EmailService>();

─── Cách 4: Manual DI (không dùng thư viện) ───

// Composition Root - nơi tạo tất cả dependencies
public class CompositionRoot {
    public static OrderService CreateOrderService() {
        IEmailService emailService = new EmailService();
        return new OrderService(emailService);  // Tự inject thủ công
    }
}

// Sử dụng
var orderService = CompositionRoot.CreateOrderService();


================================================================================
4. SO SÁNH NHANH
================================================================================

╔═══════════════════╦════════════════════╦══════════════════════╗
║                   ║    .NET CORE       ║   .NET FRAMEWORK     ║
╠═══════════════════╬════════════════════╬══════════════════════╣
║ Built-in DI       ║ ✅ Có              ║ ❌ Không              ║
║ Package           ║ Microsoft.Ext.DI   ║ Autofac/Unity/Ninject║
║ Cấu hình          ║ Program.cs         ║ Global.asax/Startup  ║
║ Lifetime          ║ 3 loại built-in    ║ Tùy thư viện         ║
║ Độ phức tạp       ║ Đơn giản           ║ Phức tạp hơn         ║
╚═══════════════════╩════════════════════╩══════════════════════╝

================================================================================
5. LỢI ÍCH CỦA DI
================================================================================

  ✅ Loose coupling     → Giảm phụ thuộc giữa các class
  ✅ Testability         → Dễ mock/stub khi unit test
  ✅ Maintainability     → Dễ thay đổi implementation
  ✅ Single Responsibility → Mỗi class chỉ lo việc của mình
  ✅ Reusability         → Tái sử dụng component dễ dàng
